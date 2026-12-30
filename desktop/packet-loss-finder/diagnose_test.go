package main

import "testing"

func pt(kind string, sent, lost int) *Point {
	p := &Point{Kind: kind}
	for i := 0; i < sent; i++ {
		p.add(10, i >= lost)
	}
	return p
}
func TestDiagnose(t *testing.T) {
	for _, c := range []struct {
		want string
		ps   []*Point
	}{
		{"none", []*Point{pt("internet", 0, 0)}},
		{"clean", []*Point{pt("home", 100, 0), pt("provider", 100, 0), pt("internet", 100, 0), pt("internet", 100, 1)}},
		{"clean", []*Point{pt("home", 100, 40), pt("provider", 100, 90), pt("internet", 100, 0), pt("internet", 100, 0)}}, // routers ignoring ping
		{"home", []*Point{pt("home", 100, 9), pt("provider", 100, 9), pt("internet", 100, 9), pt("internet", 100, 9)}},
		{"provider", []*Point{pt("home", 100, 0), pt("provider", 100, 9), pt("internet", 100, 9), pt("internet", 100, 9)}},
		{"beyond", []*Point{pt("home", 100, 0), pt("provider", 100, 0), pt("internet", 100, 9), pt("internet", 100, 9)}},
		{"server", []*Point{pt("home", 100, 0), pt("internet", 100, 9), pt("internet", 100, 0)}},
		{"unknown", []*Point{pt("home", 100, 0), pt("internet", 100, 100), pt("internet", 100, 100)}},
		{"unclear", []*Point{pt("internet", 100, 9), pt("internet", 100, 9)}},
		{"unclear", []*Point{pt("home", 100, 100), pt("internet", 100, 9), pt("internet", 100, 9)}},
	} {
		if g := diagnose(c.ps).Where; g != c.want {
			t.Errorf("got %s, want %s", g, c.want)
		}
	}
}
