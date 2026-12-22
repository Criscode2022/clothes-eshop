# Templates

Starting points that the app never loads: they sit outside `src/`.

## WebMCP template

[WebMCP](https://angular.dev/ai/webmcp) lets an AI agent running in the browser call tools that your app provides, such as "add a note", instead of clicking through the page. Use this template to give every app made from this repository its own tools.

It is off by default: the file sits outside `src/`, so the app never loads it. To turn a piece on, copy it into `src/`:

| You want                                     | Copy                                                                                                                                                             | Into                                                |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| A tool the whole app offers                  | `provideExperimentalWebMcpTools([...])`                                                                                                                          | `providers` in `src/app/app.config.ts`              |
| A tool that exists only while a page is open | `provideExperimentalWebMcpTools([...])` in that route's `providers`, plus `withAutoCleanupInjectors()` in `provideRouter()` so the tool goes away when you leave | `src/app/app.routes.ts` and `src/app/app.config.ts` |
| A tool owned by a service                    | `declareExperimentalWebMcpTool({...})` inside a `@Service()`                                                                                                     | A root service                                      |
| A form that agents can fill in               | `experimentalWebMcpTool` in the `form()` options, plus `provideExperimentalWebMcpForms()`                                                                        | The form's component, and `src/app/app.config.ts`   |

Things to know:

- **WebMCP is experimental.** The [WebMCP spec](https://github.com/webmachinelearning/webmcp) changes often, and Angular can change these APIs in any release, not only in major versions.
- Tool names must be unique. Register tools in the app, a route, or a root service, not in a component that can appear twice.
- Angular does not check what an agent sends, so validate the input inside each tool.
- A form tool's input schema comes from the form's starting values, so use real values (`''`, `0`, a non-empty array), never `null`.
- In unit tests, use a mock such as [`@mcp-b/webmcp-polyfill`](https://www.npmjs.com/package/@mcp-b/webmcp-polyfill).
