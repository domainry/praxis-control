package databasehost

import (
	"os"
	"path/filepath"
	"testing"
)

func TestConfigFromEnvironmentUsesOneExplicitDatabaseContract(t *testing.T) {
	t.Setenv("DATABASE_DRIVER", "")
	t.Setenv("APP_DB_PATH", "")
	t.Setenv("DATABASE_DSN", "")
	t.Setenv("DATABASE_SCHEMA", "")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("runtime accepted a missing DATABASE_DSN")
	}

	t.Setenv("DATABASE_DSN", "postgres://app@db.example/praxis")
	config, err := ConfigFromEnvironment()
	if err != nil || config.Driver != "postgres" || config.Schema != "public" || config.SQLitePath != "" {
		t.Fatalf("runtime did not select the PostgreSQL host: %v", err)
	}

	for _, driver := range []string{"sqlite", "mysql", "tidb"} {
		t.Setenv("DATABASE_DRIVER", driver)
		if _, err := ConfigFromEnvironment(); err == nil {
			t.Fatalf("runtime accepted alternate driver %s", driver)
		}
	}

	t.Setenv("DATABASE_DRIVER", "postgres")
	t.Setenv("APP_DB_PATH", "data/legacy.db")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("runtime accepted a legacy database file path")
	}
}

func TestOpenSQLiteSecuresOnePersistentFile(t *testing.T) {
	directory := filepath.Join(t.TempDir(), "control")
	path := filepath.Join(directory, "control.db")
	host, err := Open(t.Context(), Config{Driver: "sqlite", SQLitePath: path})
	if err != nil {
		t.Fatal(err)
	}
	defer host.Close()
	if host.FilePath() != path || host.Driver() != "sqlite" {
		t.Fatalf("host path=%q driver=%q", host.FilePath(), host.Driver())
	}
	information, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	if information.Mode().Perm() != 0o600 {
		t.Fatalf("database mode=%o", information.Mode().Perm())
	}
}

func TestOpenSQLiteRejectsLinksBroadFileAndWritableDirectory(t *testing.T) {
	directory := t.TempDir()
	target := filepath.Join(directory, "target.db")
	if err := os.WriteFile(target, []byte{}, 0o600); err != nil {
		t.Fatal(err)
	}
	link := filepath.Join(directory, "link.db")
	if err := os.Symlink(target, link); err != nil {
		t.Fatal(err)
	}
	if _, err := Open(t.Context(), Config{Driver: "sqlite", SQLitePath: link}); err == nil {
		t.Fatal("SQLite accepted a symbolic link")
	}
	hardLink := filepath.Join(directory, "hard-link.db")
	if err := os.Link(target, hardLink); err != nil {
		t.Fatal(err)
	}
	if _, err := Open(t.Context(), Config{Driver: "sqlite", SQLitePath: target}); err == nil {
		t.Fatal("SQLite accepted a multiply linked file")
	}
	if err := os.Remove(hardLink); err != nil {
		t.Fatal(err)
	}
	if err := os.Chmod(target, 0o640); err != nil {
		t.Fatal(err)
	}
	if _, err := Open(t.Context(), Config{Driver: "sqlite", SQLitePath: target}); err == nil {
		t.Fatal("SQLite accepted a group-readable file")
	}

	unsafeDirectory := filepath.Join(directory, "unsafe")
	if err := os.Mkdir(unsafeDirectory, 0o777); err != nil {
		t.Fatal(err)
	}
	if err := os.Chmod(unsafeDirectory, 0o777); err != nil {
		t.Fatal(err)
	}
	if _, err := Open(t.Context(), Config{Driver: "sqlite", SQLitePath: filepath.Join(unsafeDirectory, "control.db")}); err == nil {
		t.Fatal("SQLite accepted a group/world writable directory")
	}
}

func TestExplicitDevelopmentSQLite(t *testing.T) {
	t.Setenv("PRAXIS_CONTROL_DEVELOPMENT", "true")
	t.Setenv("DATABASE_DRIVER", "sqlite")
	t.Setenv("APP_DB_PATH", "")
	t.Setenv("DATABASE_DSN", "")
	path := filepath.Join(t.TempDir(), "control.db")
	t.Setenv("PRAXIS_CONTROL_SQLITE_PATH", path)
	cfg, err := ConfigFromEnvironment()
	if err != nil || cfg.SQLitePath != path || cfg.Driver != "sqlite" {
		t.Fatal(cfg, err)
	}
	t.Setenv("DATABASE_DSN", "postgres://other")
	if _, err := ConfigFromEnvironment(); err == nil {
		t.Fatal("two databases")
	}
}
