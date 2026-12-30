# Packet Loss Finder
Windows app that pings your router, provider and two internet servers to show where packets are lost. It changes no settings and needs no administrator rights.

Build: `GOOS=windows GOARCH=amd64 CGO_ENABLED=0 go build -trimpath -ldflags "-s -w -H windowsgui" -o PacketLossFinder.exe .`
Test: `go test ./...`. On Mac or Linux, `SIM=home go run .` runs it on a simulated network (clean, home, provider, server).
