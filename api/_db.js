// 저장소: Neon Postgres(무료). Vercel Storage에서 프로젝트에 연결하면 생기는 DATABASE_URL로 접속한다.
// 표는 처음 쓸 때 스스로 만든다. 연결 전이면 ready()가 false라서 번호와 미리보기 그림 없이 돌아간다.
const { neon } = require('@neondatabase/serverless');

const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL || '';
let sql = null;
const TABLES = [
  'create table if not exists yj_counter (id text primary key, n bigint not null)',
  'create table if not exists yj_made (k text primary key, n integer not null)',
  'create table if not exists yj_recipe (short text primary key, code text not null)',
  'create table if not exists yj_image (id text primary key, type text not null, body bytea not null, at timestamptz not null default now())',
];

// 표가 없다는 오류(42P01)일 때만 표를 만들고 한 번 더 한다
async function query(text, params) {
  sql = sql || neon(url());
  try { return await sql.query(text, params || []); } catch (e) {
    if (!e || e.code !== '42P01') throw e;
    // 동시에 만들면 한쪽이 '이미 있음'으로 실패할 수 있다. 진짜 문제라면 아래 재시도에서 드러난다
    for (const t of TABLES) await sql.query(t).catch(() => {});
    return sql.query(text, params || []);
  }
}
module.exports = { query, ready: () => !!url() };
