// Packet Loss Finder: measures where packets are lost between this PC and the
// internet. It only sends pings. It changes no settings and never touches games.
package main

import (
	"crypto/rand"
	_ "embed"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"
)

//go:embed ui.html
var page string

type App struct {
	sync.Mutex
	points  []*Point
	running bool
	stop    chan struct{}
	start   time.Time
	end     time.Time
	total   time.Duration
	seen    time.Time
}

func (a *App) begin(d time.Duration) {
	a.Lock()
	if a.running {
		a.Unlock()
		return
	}
	stop := make(chan struct{})
	a.running, a.stop, a.points, a.start, a.end, a.total = true, stop, nil, time.Now(), time.Time{}, d
	a.Unlock()
	go func() {
		ps := findPath()
		a.Lock()
		a.points, a.start = ps, time.Now()
		a.Unlock()
		tick, done := time.NewTicker(500*time.Millisecond), time.After(d)
		defer tick.Stop()
		var wg sync.WaitGroup
	loop:
		for {
			for _, p := range ps {
				wg.Add(1)
				go func(p *Point) {
					defer wg.Done()
					_, ms, ok := probe(p.IP, 128, time.Second)
					a.Lock()
					p.add(ms, ok)
					a.Unlock()
				}(p)
			}
			select {
			case <-stop:
				break loop
			case <-done:
				break loop
			case <-tick.C:
			}
		}
		wg.Wait()
		a.Lock()
		a.running, a.end = false, time.Now()
		a.Unlock()
	}()
}

func (a *App) elapsed() time.Duration {
	if a.start.IsZero() {
		return 0
	}
	if a.running {
		return time.Since(a.start)
	}
	return a.end.Sub(a.start)
}

func (a *App) report() string {
	var b strings.Builder
	r := diagnose(a.points)
	fmt.Fprintf(&b, "PACKET LOSS REPORT\r\n\r\nStarted: %s\r\nLength:  %s\r\n\r\nResult: %s\r\n%s\r\n\r\n", a.start.Format("2 January 2006, 15:04:05 MST"), a.elapsed().Round(time.Second), r.Title, r.Text)
	fmt.Fprintf(&b, "%-15s %-16s %7s %7s %7s %9s %8s %9s\r\n", "Point", "Address", "Sent", "Lost", "Loss", "Average", "Highest", "Jitter")
	for _, p := range a.points {
		fmt.Fprintf(&b, "%-15s %-16s %7d %7d %6.1f%% %6.0f ms %5d ms %6.1f ms\r\n", p.Name, p.IP, p.Sent, p.Lost, p.loss(), p.Avg, p.Max, p.Jit)
	}
	b.WriteString("\r\nOne ping was sent to each point every half second. Some routers skip pings to\r\nthemselves, so loss matters only when it continues to the points after it.\r\n")
	return b.String()
}

func main() {
	a := &App{seen: time.Now().Add(20 * time.Second)}
	key := make([]byte, 16)
	if _, err := rand.Read(key); err != nil {
		os.Exit(1)
	}
	token := hex.EncodeToString(key)
	ln, err := net.Listen("tcp", "127.0.0.1:0") // reachable from this PC only
	if err != nil {
		os.Exit(1)
	}
	host := ln.Addr().String()
	guard := func(f http.HandlerFunc) http.HandlerFunc {
		return func(w http.ResponseWriter, r *http.Request) {
			if r.Host != host || r.URL.Query().Get("k") != token {
				http.Error(w, "Not allowed", http.StatusForbidden)
				return
			}
			w.Header().Set("Cache-Control", "no-store")
			w.Header().Set("Referrer-Policy", "no-referrer")
			f(w, r)
		}
	}
	post := func(f http.HandlerFunc) http.HandlerFunc {
		return guard(func(w http.ResponseWriter, r *http.Request) {
			if r.Method != http.MethodPost {
				http.Error(w, "Use POST", http.StatusMethodNotAllowed)
				return
			}
			f(w, r)
		})
	}
	http.HandleFunc("/", guard(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "text/html; charset=utf-8")
		fmt.Fprint(w, page)
	}))
	http.HandleFunc("/state", guard(func(w http.ResponseWriter, r *http.Request) {
		a.Lock()
		defer a.Unlock()
		a.seen = time.Now()
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]any{"running": a.running, "points": a.points, "elapsed": a.elapsed().Seconds(), "total": a.total.Seconds(), "result": diagnose(a.points)})
	}))
	http.HandleFunc("/start", post(func(w http.ResponseWriter, r *http.Request) {
		m, _ := strconv.Atoi(r.URL.Query().Get("min"))
		if m < 1 || m > 120 {
			m = 10
		}
		a.begin(time.Duration(m) * time.Minute)
	}))
	http.HandleFunc("/stop", post(func(w http.ResponseWriter, r *http.Request) {
		a.Lock()
		defer a.Unlock()
		if a.running && a.stop != nil {
			close(a.stop)
			a.stop = nil
		}
	}))
	http.HandleFunc("/report", guard(func(w http.ResponseWriter, r *http.Request) {
		a.Lock()
		defer a.Unlock()
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		w.Header().Set("Content-Disposition", `attachment; filename="packet-loss-report.txt"`)
		fmt.Fprint(w, a.report())
	}))
	// Close the app a while after its window is closed. Browsers slow down
	// hidden tabs to about one update a minute, so wait longer than that.
	go func() {
		for range time.Tick(5 * time.Second) {
			a.Lock()
			idle := time.Since(a.seen) > 150*time.Second
			a.Unlock()
			if idle {
				os.Exit(0)
			}
		}
	}()
	openBrowser("http://" + host + "/?k=" + token)
	http.Serve(ln, nil)
}
