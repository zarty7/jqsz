// 临时兜底类型：在未运行 `react-router typegen` 时，避免 IDE 爆红
// 真实类型由 `.react-router/types` 生成并与此声明合并/覆盖
declare module "./+types/*" {
  export namespace Route {
    export type MetaArgs = any;
    export type LinksFunction = (...args: any[]) => Array<Record<string, any>>;
    export type ErrorBoundaryProps = { error: unknown };
  }
}
