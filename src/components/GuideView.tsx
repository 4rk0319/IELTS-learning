export function GuideView() {
  const criteriaRows = [
    {
      criterion: 'Task Response / Achievement',
      band5: '設問の一部のみに触れるか、主張と根拠のつながりが弱い。語数不足や具体例不足が起きやすい。',
      band6: '設問の全パートに一応触れるが展開に偏りがある。立場が途中で曖昧になりやすい。',
      band7: '設問の全要素に明確な立場を示し、主要な論点を関連性の高い根拠で論理的に支えている。',
      band8: '設問のあらゆる側面に十分に深掘りされた回答を提示し、例示と結論の説得力が極めて高い。',
    },
    {
      criterion: 'Coherence & Cohesion',
      band5: '論理の飛躍や段落分けの不統一があり、接続詞の誤用・同じ語の単純反復が見られる。',
      band6: '全体構成は追えるが、接続詞（However等）の機械的・反復的使用が目立つ。',
      band7: '各パラグラフに明確な中心話題があり、指示語や接続表現を用いて自然な論理の進行を実現。',
      band8: 'パラグラフ構成が洗練されており、読み手が意識せずに論旨を追えるシームレスな結束性。',
    },
    {
      criterion: 'Lexical Resource',
      band5: '日常的な基本語彙が中心で、言い換えの幅が狭くスペルミスや品詞誤用が複数見られる。',
      band6: '一般的な話題に十分な語彙を持つが、コロケーションの不自然さやスペルミスが散見される。',
      band7: 'トピック固有のやや高度な語彙やコロケーションを柔軟に使い分け、的確な言い換えが可能。',
      band8: '精密で自然な語彙選択（Less common items）を幅広く使いこなし、誤用が極めて稀。',
    },
    {
      criterion: 'Grammatical Range & Accuracy',
      band5: '単文中心で、複文に挑戦すると時制・三単現・冠詞などの基本エラーが増えやすい。',
      band6: '単文と複文を混在させるが、複雑な構文になると文法エラーが増える。',
      band7: '関係節・分詞構文・条件節など多様な複文構造を安定して用い、大部分の文がエラーなし。',
      band8: '広範な構文バリエーションを自在に制御し、ごく軽微なスリップを除き文法的正確性が極めて高い。',
    },
  ];

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">
          IELTS 採点基準 ＆ プロンプト設計ガイド
        </h1>
        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
          IELTS Prompt Studio は、Band 4.0〜9.0 の公式バンドディスクリプターと5要素プロンプト構造（Role / Criteria / System Metrics / Constraints / Output Format）に基づいて AI 出力を制御しています。
        </p>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70">
          <h2 className="font-display text-base font-semibold text-slate-900">
            IELTS Writing / Speaking 4基準 バンド比較表（Band 4.5〜8.0+）
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                <th className="py-3 px-4 w-44">評価基準</th>
                <th className="py-3 px-4">Band 4.5–5.5（基礎・中級）</th>
                <th className="py-3 px-4">Band 6.0（標準・通過点）</th>
                <th className="py-3 px-4">Band 7.0（海外院・専門職基準）</th>
                <th className="py-3 px-4">Band 8.0+（高得点水準）</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {criteriaRows.map((row) => (
                <tr key={row.criterion}>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 align-top">
                    {row.criterion}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 align-top leading-relaxed">
                    {row.band5}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 align-top leading-relaxed">
                    {row.band6}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 align-top leading-relaxed">
                    {row.band7}
                  </td>
                  <td className="py-3.5 px-4 text-slate-900 align-top leading-relaxed">
                    {row.band8}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          AI採点の精度を高める3つの技術的工夫
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">01. システム語数計測の注入</h3>
            <p className="text-slate-600 leading-relaxed">
              LLMは英語エッセイの語数カウントを誤りやすいため、ブラウザ側で厳密に計測した語数と規定達成判定（Task 1: 150語 / Task 2: 250語）を変数としてプロンプトに自動挿入します。
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">02. 先読み保護の3段階リスニング</h3>
            <p className="text-slate-600 leading-relaxed">
              問題とスクリプトを同時に見せないステップ制御により、本番同様の「30秒先読み → 多アクセント音声再生 → 採点＆スクリプト確認」の学習サイクルを強制します。
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-slate-900">03. ビルトインAIチャット ＆ 外部AI事前入力起動</h3>
            <p className="text-slate-600 leading-relaxed">
              Claude.ai や ChatGPT の公式Web画面はセキュリティ制限（X-Frame-Options / CSP）により iframe 内への埋め込みがブロックされるため、スタジオ内のビルトインAIチャット実行と、プロンプト自動入力済みURL（?q=）での外部AI起動を組み合わせています。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
