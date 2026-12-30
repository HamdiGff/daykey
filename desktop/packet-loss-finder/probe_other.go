//go:build !windows

package main

import (
	"fmt"
	"math/rand"
	"os"
	"time"
)

// Simulated network for development. SIM can be clean, home, provider or server.
func probe(ip string, ttl int, _ time.Duration) (string, int, bool) {
	hops := []string{"192.168.0.1", "100.64.0.1", "203.0.113.9", ip}
	if ttl < len(hops) {
		return hops[ttl-1], ttl, false
	}
	base := map[string]int{hops[0]: 1, hops[1]: 6}[ip]
	if base == 0 {
		base = 32
	}
	sim, lossy := os.Getenv("SIM"), false
	switch sim {
	case "home":
		lossy = true
	case "provider":
		lossy = ip != hops[0]
	case "server":
		lossy = ip == "8.8.8.8"
	}
	time.Sleep(time.Millisecond)
	if lossy && rand.Float64() < 0.12 {
		return "", 0, false
	}
	return ip, base + rand.Intn(3), true
}

func openBrowser(url string) { fmt.Println(url) }
