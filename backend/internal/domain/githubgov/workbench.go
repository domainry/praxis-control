package githubgov

type RunSource struct {
	Tenant, User, Runtime, Workspace, Session, Run string
}

type PublicationInput struct {
	Action string   `json:"action"`
	Paths  []string `json:"paths,omitempty"`
	Until  int64    `json:"until,omitempty"`
	Proof  []byte   `json:"proof,omitempty"`
}

type PublicationView struct {
	Repository string            `json:"repository"`
	Head       string            `json:"head"`
	Paths      []string          `json:"paths,omitempty"`
	Files      map[string]string `json:"files,omitempty"`
	Until      int64             `json:"until,omitempty"`
	Proof      []byte            `json:"proof,omitempty"`
	Pull       string            `json:"pull,omitempty"`
}
