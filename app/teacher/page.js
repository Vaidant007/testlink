            {test.attempts.length > 0 && (
              <div style={{ display: 'grid', gap: 8 }}>
                <b>Class average: {(test.attempts.reduce((sum, a) => sum + a.score, 0) / test.attempts.length).toFixed(1)} / {test.questions.length}</b>
                <b>Most missed</b>
                {test.questions
                  .map((q, i) => ({ n: i + 1, text: q.question, wrong: test.attempts.filter((a) => a.answers[i] !== q.answer).length }))
                  .filter((q) => q.wrong > 0)
                  .sort((a, b) => b.wrong - a.wrong)
                  .slice(0, 5)
                  .map((q) => (
                    <div key={q.n}>
                      Q{q.n}. {q.text} ({q.wrong} of {test.attempts.length} wrong)
                      <div style={{ height: 8, borderRadius: 4, background: '#d9485f', width: `${(q.wrong / test.attempts.length) * 100}%` }} />
                    </div>
                  ))}
              </div>
            )}