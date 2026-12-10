package main

import (
	"bufio"
	"crypto/tls"
	"fmt"
	"log"
	"net/mail"
	"net/smtp"
	"os"
	"strings"

	"github.com/joho/godotenv"
)

type config struct {
	host, port, username, password, from string
}

func loadConfig() (config, error) {
	// .env is optional; real environment variables also work.
	_ = godotenv.Load()

	c := config{
		host:     os.Getenv("SMTP_HOST"),
		port:     os.Getenv("SMTP_PORT"),
		username: os.Getenv("SMTP_USERNAME"),
		password: os.Getenv("SMTP_PASSWORD"),
		from:     os.Getenv("SMTP_FROM"),
	}
	var missing []string
	for k, v := range map[string]string{
		"SMTP_HOST": c.host, "SMTP_PORT": c.port, "SMTP_USERNAME": c.username,
		"SMTP_PASSWORD": c.password, "SMTP_FROM": c.from,
	} {
		if v == "" {
			missing = append(missing, k)
		}
	}
	if len(missing) > 0 {
		return c, fmt.Errorf("missing env vars: %s", strings.Join(missing, ", "))
	}
	return c, nil
}

func send(c config, to, body string) error {
	addr := c.host + ":" + c.port
	conn, err := tls.Dial("tcp", addr, &tls.Config{ServerName: c.host})
	if err != nil {
		return err
	}
	cl, err := smtp.NewClient(conn, c.host)
	if err != nil {
		return err
	}
	defer cl.Close()

	if err = cl.Auth(smtp.PlainAuth("", c.username, c.password, c.host)); err != nil {
		return err
	}
	if err = cl.Mail(c.from); err != nil {
		return err
	}
	if err = cl.Rcpt(to); err != nil {
		return err
	}
	w, err := cl.Data()
	if err != nil {
		return err
	}
	msg := fmt.Sprintf("From: %s\r\nTo: %s\r\nSubject: Message from Sumopod SMTP\r\n\r\n%s\r\n", c.from, to, body)
	if _, err = w.Write([]byte(msg)); err != nil {
		return err
	}
	if err = w.Close(); err != nil {
		return err
	}
	return cl.Quit()
}

func main() {
	cfg, err := loadConfig()
	if err != nil {
		log.Fatal(err)
	}

	in := bufio.NewReader(os.Stdin)
	readLine := func(prompt string) (string, bool) {
		fmt.Print(prompt)
		s, err := in.ReadString('\n')
		if err != nil && s == "" {
			return "", false
		}
		return strings.TrimSpace(s), true
	}

	var to string
	for {
		s, ok := readLine("Destination email: ")
		if !ok {
			return
		}
		if a, err := mail.ParseAddress(s); err == nil {
			to = a.Address
			break
		}
		fmt.Println("Invalid email address, try again.")
	}

	fmt.Printf("Sending to %s. Type a message and press Enter to send; Ctrl+D or /quit to exit.\n", to)
	for {
		line, ok := readLine("> ")
		if !ok || line == "/quit" {
			fmt.Println()
			return
		}
		if line == "" {
			continue
		}
		if err := send(cfg, to, line); err != nil {
			fmt.Println("error:", err)
			continue
		}
		fmt.Println("sent")
	}
}
