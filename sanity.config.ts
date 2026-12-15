import { defineConfig } from "sanity";
import { deskTool } from "sanity/desk";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemas";
import { codeInput } from "@sanity/code-input";
import { table } from "@sanity/table";
import { projectId, dataset } from "./lib/env.api";

export default defineConfig({
  name: "mahan-montazeri",
  title: "Mahan Montazeri",
  basePath: "/studio",
  projectId,
  dataset,
  plugins: [
    deskTool({
      structure: (S) => S.list().title("Content").items([
        ...S.documentTypeListItems().filter((item) => item.getId() !== "afterHoursSettings"),
        S.divider(),
        S.listItem()
          .title("After Hours Settings")
          .id("afterHoursSettings")
          .child(S.document().schemaType("afterHoursSettings").documentId("afterHoursSettings")),
      ]),
    }),
    visionTool(), codeInput(), table(),
  ],
  document: {
    newDocumentOptions: (options) =>
      options.filter((option) => option.templateId !== "afterHoursSettings"),
  },
  schema: { types: schemaTypes },
});
