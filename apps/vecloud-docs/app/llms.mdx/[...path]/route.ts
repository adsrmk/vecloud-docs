import { docsLlms } from '@/lib/source';

export const revalidate = false;
// other paths are 404s, never cached responses
export const dynamicParams = false;

export async function GET(
  _req: Request,
  { params }: RouteContext<'/llms.mdx/[...path]'>,
) {
  const { path } = await params;
  const response = await docsLlms.serve(`/${path.join('/')}`);
  if (!response) return new Response(null, { status: 404 });
  // The same HTML URL can negotiate this representation.
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function generateStaticParams() {
  const params: { path: string[] }[] = [];
  for (const file of await docsLlms.files()) {
    // `/llms.txt` and `/llms-full.txt` have their own routes
    if (!/^\/llms(-full)?\.txt$/.test(file))
      params.push({ path: decodeURI(file).slice(1).split('/') });
  }
  return params;
}
