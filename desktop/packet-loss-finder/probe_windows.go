package main

import (
	"encoding/binary"
	"net"
	"os/exec"
	"syscall"
	"time"
	"unsafe"
)

// Uses the Windows ping API, so the app needs no administrator rights.
var (
	iphlp      = syscall.NewLazyDLL("iphlpapi.dll")
	icmpCreate = iphlp.NewProc("IcmpCreateFile")
	icmpClose  = iphlp.NewProc("IcmpCloseHandle")
	icmpSend   = iphlp.NewProc("IcmpSendEcho")
)

type ipOptions struct {
	TTL, TOS, Flags, Size uint8
	Data                  uintptr
}

func probe(ip string, ttl int, timeout time.Duration) (string, int, bool) {
	addr := net.ParseIP(ip).To4()
	if addr == nil {
		return "", 0, false
	}
	h, _, _ := icmpCreate.Call()
	if h == 0 || h == ^uintptr(0) {
		return "", 0, false
	}
	defer icmpClose.Call(h)
	data := []byte("steadyframe-packet-loss-finder!!")
	reply := make([]byte, 512)
	opt := ipOptions{TTL: uint8(ttl)}
	n, _, _ := icmpSend.Call(h, uintptr(binary.LittleEndian.Uint32(addr)),
		uintptr(unsafe.Pointer(&data[0])), uintptr(len(data)), uintptr(unsafe.Pointer(&opt)),
		uintptr(unsafe.Pointer(&reply[0])), uintptr(len(reply)), uintptr(timeout.Milliseconds()))
	if n == 0 {
		return "", 0, false
	}
	from := net.IP(append([]byte{}, reply[0:4]...)).String()
	status := binary.LittleEndian.Uint32(reply[4:8])
	ms := int(binary.LittleEndian.Uint32(reply[8:12]))
	return from, ms, status == 0 // a hop on the way answers with another status
}

func openBrowser(url string) { exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start() }
