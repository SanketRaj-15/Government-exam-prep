import { NextResponse } from 'next/server';
import { db } from '@vercel/postgres';

async function initializeDatabase(client: any) {
  await client.sql`
    CREATE TABLE IF NOT EXISTS bpsc_performance (
      subject_id VARCHAR(50) PRIMARY KEY,
      correct_count INT DEFAULT 0,
      total_count INT DEFAULT 0
    );
  `;
  
  const rowCount = await client.sql`SELECT COUNT(*) FROM bpsc_performance;`;
  if (parseInt(rowCount.rows[0].count) === 0) {
    await client.sql`
      INSERT INTO bpsc_performance (subject_id, correct_count, total_count) VALUES
      ('hist-bihar', 14, 20),
      ('curr-affairs', 8, 20),
      ('gen-science', 17, 20),
      ('geo-econ', 11, 20);
    `;
  }
}

export async function GET() {
  try {
    const client = await db.connect();
    await initializeDatabase(client);
    const { rows } = await client.sql`SELECT * FROM bpsc_performance;`;
    
    const performanceMap = rows.reduce((acc: any, row: any) => {
      acc[row.subject_id] = { correct: row.correct_count, total: row.total_count };
      return acc;
    }, {});

    return NextResponse.json(performanceMap);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { subjectId, isCorrect } = await request.json();
    const client = await db.connect();
    
    const incrementCorrect = isCorrect ? 1 : 0;

    await client.sql`
      INSERT INTO bpsc_performance (subject_id, correct_count, total_count)
      VALUES (${subjectId}, ${incrementCorrect}, 1)
      ON CONFLICT (subject_id) DO UPDATE SET
        correct_count = bpsc_performance.correct_count + ${incrementCorrect},
        total_count = bpsc_performance.total_count + 1;
    `;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}