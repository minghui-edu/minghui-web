/**
 * 結構化資料：每個 schema 各放一個 <script type="application/ld+json">。
 * 不把多個 schema 包成陣列放在同一個 script，部分解析程式（含 Clarity 記錄到的錯誤
 * `r["@context"].toLowerCase`）會假設最外層是物件。
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function JsonLd({ data }: { data: Record<string, any> | Record<string, any>[] }) {
  const list = Array.isArray(data) ? data : [data];
  return (
    <>
      {list.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      ))}
    </>
  );
}
