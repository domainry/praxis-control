package runtimecontrol

import (
	"go/ast"
	"go/parser"
	"go/token"
	"io/fs"
	"strconv"
	"strings"
	"testing"
)

func TestHandlerBoundaryUsesFunctionOrientedCapabilities(t *testing.T) {
	files, err := parser.ParseDir(token.NewFileSet(), ".", func(info fs.FileInfo) bool {
		return strings.HasSuffix(info.Name(), ".go") && !strings.HasSuffix(info.Name(), "_test.go")
	}, 0)
	if err != nil {
		t.Fatal(err)
	}
	packageNode := files["runtimecontrol"]
	if packageNode == nil {
		t.Fatal("runtimecontrol handler package not found")
	}
	requiredFunctions := map[string]bool{
		"ExecuteWorkspaceCommand": false,
		"ReconcileWorkspaces":     false,
		"ReconcileRuntimes":       false,
		"ReconcileIdleRuntimes":   false,
		"RequestRuntimeSnapshot":  false,
		"RegisterNode":            false,
	}
	requiredCapabilities := map[string]bool{
		"WorkspaceCommandCapabilities":        false,
		"WorkspaceReconciliationCapabilities": false,
		"IdleRuntimeCapabilities":             false,
		"SnapshotRequestCapabilities":         false,
		"NodeRegistrationCapabilities":        false,
	}
	for _, file := range packageNode.Files {
		for _, importNode := range file.Imports {
			path, unquoteErr := strconv.Unquote(importNode.Path.Value)
			if unquoteErr != nil {
				t.Fatal(unquoteErr)
			}
			if path == "database/sql" || path == "net/http" || strings.Contains(path, "domainry-orm") ||
				strings.Contains(path, "/httpapi/") || strings.Contains(path, "/runtimebindings/") ||
				strings.Contains(path, "/composition/") {
				t.Fatalf("handler imports infrastructure package %q", path)
			}
		}
		for _, declaration := range file.Decls {
			switch node := declaration.(type) {
			case *ast.FuncDecl:
				if node.Recv == nil {
					if _, required := requiredFunctions[node.Name.Name]; required {
						requiredFunctions[node.Name.Name] = true
					}
				}
			case *ast.GenDecl:
				for _, specification := range node.Specs {
					typeSpecification, ok := specification.(*ast.TypeSpec)
					if !ok {
						continue
					}
					name := typeSpecification.Name.Name
					for _, forbidden := range []string{"Application", "Service", "Manager", "Repository"} {
						if name == forbidden || strings.HasSuffix(name, forbidden) {
							t.Fatalf("handler declares dependency-holding %s type", name)
						}
					}
					if _, required := requiredCapabilities[name]; required {
						if _, ok := typeSpecification.Type.(*ast.InterfaceType); !ok {
							t.Fatalf("%s is not a capability interface", name)
						}
						requiredCapabilities[name] = true
					}
				}
			}
		}
	}
	for name, found := range requiredFunctions {
		if !found {
			t.Fatalf("missing function-oriented handler %s", name)
		}
	}
	for name, found := range requiredCapabilities {
		if !found {
			t.Fatalf("missing action-specific capability %s", name)
		}
	}
}
