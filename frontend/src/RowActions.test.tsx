import assert from "node:assert/strict";
import test from "node:test";
import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { RowActions } from "./components/ui";

test("RowActions renders up to 3 inline actions, collapses 4th+ into overflow menu, and stops row-click propagation", () => {
  const clicked: string[] = [];
  let rowClicked = false;

  render(
    <div onClick={() => { rowClicked = true; }}>
      <RowActions
        moreLabel="More actions"
        actions={[
          { key: "details", label: "Details", onClick: () => clicked.push("details") },
          { key: "edit", label: "Edit", onClick: () => clicked.push("edit") },
          { key: "toggle", label: "Disable", onClick: () => clicked.push("toggle") },
          { key: "delete", label: "Delete", danger: true, onClick: () => clicked.push("delete") },
        ]}
      />
    </div>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Details" }));
  fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  fireEvent.click(screen.getByRole("button", { name: "Disable" }));
  assert.equal(screen.queryByRole("menuitem", { name: "Delete" }), null);

  const moreTrigger = screen.getByRole("button", { name: "More actions" });
  fireEvent.click(moreTrigger);
  const deleteItem = screen.getByRole("menuitem", { name: "Delete" });
  assert.ok(deleteItem.className.includes("pc-row-actions__item--danger"));
  fireEvent.click(deleteItem);

  assert.deepEqual(clicked, ["details", "edit", "toggle", "delete"]);
  assert.equal(rowClicked, false);
});
