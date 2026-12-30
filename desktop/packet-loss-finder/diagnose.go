package main

import (
	"math"
	"net"
	"time"
)

type Point struct {
	Name           string  `json:"name"`
	IP             string  `json:"ip"`
	Kind           string  `json:"kind"` // home, provider or internet
	Sent           int     `json:"sent"`
	Lost           int     `json:"lost"`
	Avg            float64 `json:"avg"`
	Max            int     `json:"max"`
	Jit            float64 `json:"jitter"`
	Hist           []int   `json:"hist"` // last results in ms, -1 means lost
	sum, got, last int
	jsum           float64
}

func (p *Point) add(ms int, ok bool) {
	p.Sent++
	v := ms
	if !ok {
		p.Lost++
		v = -1
	} else {
		if p.got > 0 {
			p.jsum += math.Abs(float64(ms - p.last))
			p.Jit = p.jsum / float64(p.got)
		}
		p.got++
		p.last = ms
		p.sum += ms
		p.Avg = float64(p.sum) / float64(p.got)
		if ms > p.Max {
			p.Max = ms
		}
	}
	p.Hist = append(p.Hist, v)
	if len(p.Hist) > 120 {
		p.Hist = p.Hist[1:]
	}
}
func (p *Point) loss() float64 {
	if p.Sent == 0 {
		return 0
	}
	return 100 * float64(p.Lost) / float64(p.Sent)
}
func (p *Point) bad() bool { return p.Lost >= 2 && p.loss() >= 1 }

type Result struct {
	Where string `json:"where"`
	Title string `json:"title"`
	Text  string `json:"text"`
}

// A point counts only if loss continues beyond it: many routers ignore some
// pings to themselves while passing all other traffic.
func diagnose(ps []*Point) Result {
	var home, prov *Point
	var net []*Point
	for _, p := range ps {
		switch p.Kind {
		case "home":
			home = p
		case "provider":
			prov = p
		default:
			net = append(net, p)
		}
	}
	badNet := 0
	for _, p := range net {
		if p.bad() {
			badNet++
		}
	}
	allSilent := len(net) > 0
	for _, p := range net {
		allSilent = allSilent && p.Sent > 0 && p.got == 0
	}
	switch {
	case len(net) == 0 || net[0].Sent == 0:
		return Result{"none", "Not tested yet", "Start a test to see your result."}
	case allSilent:
		return Result{"unknown", "No answers from the internet", "Your PC is offline, or a firewall or VPN is blocking ping. Check your connection, then test again."}
	case badNet == 0:
		return Result{"clean", "No packet loss found", "Your connection held steady during this test. If games still stutter, run a 30 minute test at the time the problem usually happens."}
	case badNet < len(net):
		return Result{"server", "Loss on the way to one server only", "Your home and provider look fine, because the other server answered normally. This usually clears up without any change from you."}
	case home != nil && home.got > 0 && home.bad():
		return Result{"home", "Packets are lost inside your home", "The loss starts between your PC and your router. Connect with a cable and test again. If the loss stops, the cause is Wi-Fi: use the 5 GHz band or move closer. If it stays, try another cable or restart the router."}
	case home == nil || home.got == 0:
		return Result{"unclear", "There is loss, but your router does not answer ping", "The cause can be in your home or at your provider. Test once with a cable. If the loss stays, send the report to your provider."}
	case prov != nil && prov.got > 0 && prov.bad():
		return Result{"provider", "Packets are lost at your provider", "Your home network is fine. No setting on your PC will fix this. Save the report and send it to your internet provider."}
	}
	return Result{"beyond", "Packets are lost after your home", "Your home network is fine. The loss is at your provider or further away. Save the report and send it to your internet provider."}
}

// Finds your router and the first machine of your provider on the way out.
func findPath() []*Point {
	var ps []*Point
	var gw string
	for ttl := 1; ttl <= 8; ttl++ {
		from := ""
		for i := 0; i < 2 && from == ""; i++ {
			from, _, _ = probe("1.1.1.1", ttl, 900*time.Millisecond)
		}
		if from == "1.1.1.1" {
			break
		}
		if from == "" {
			continue
		}
		if ttl == 1 {
			gw = from
			ps = append(ps, &Point{Name: "Your router", IP: from, Kind: "home"})
			continue
		}
		if ip := net.ParseIP(from).To4(); ip != nil && ip[0] == 192 && ip[1] == 168 || from == gw {
			continue // a second router in the home
		}
		ps = append(ps, &Point{Name: "Your provider", IP: from, Kind: "provider"})
		break
	}
	return append(ps, &Point{Name: "Cloudflare", IP: "1.1.1.1", Kind: "internet"}, &Point{Name: "Google", IP: "8.8.8.8", Kind: "internet"})
}
