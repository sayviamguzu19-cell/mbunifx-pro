import { CSSProperties, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { isPreviewMode, PREVIEW_BASE_PATH } from '@/utils/is-preview-mode';
import AIEngine from './ai-engine';

const sections = [
    { id: 'dashboard', name: 'Dashboard', description: 'Your MBUNIFX.PRO trading workspace.' },
    { id: 'bot-builder', name: 'Bot Builder', description: 'Build and edit strategies in the existing Deriv Bot Builder.' },
    { id: 'free-bots', name: 'Free Bots', description: 'Explore starter bot ideas before opening them in Bot Builder.' },
    { id: 'pro-scanner', name: 'Pro Scanner', description: 'Monitor Volatility markets and digit-contract opportunities.' },
    { id: 'strategy-pro', name: 'Strategy Pro', description: 'Organize and review your trading rules.' },
    { id: 'speedbot', name: 'Speedbot', description: 'Prepare fast strategy workflows. Live execution remains locked.' },
    { id: 'ai-software', name: 'AI Software', description: 'Review AI-assisted ideas without treating estimates as guarantees.' },
    { id: 'auto-trade', name: 'Auto Trade', description: 'Automation stays disabled until official Deriv authorization is verified.' },
    { id: 'manual-trade', name: 'Manual Trade', description: 'Prepare a trade for your own review. No order is placed here.' },
    { id: 'bulk-trader', name: 'Bulk Trader', description: 'Prepare multiple trade ideas. Bulk execution is disabled.' },
    { id: 'charts', name: 'Charts', description: 'Open the existing Deriv chart workspace.' },
    { id: 'copy-trader', name: 'Copy Trader', description: 'Review strategies to follow. Copy execution is disabled.' },
    { id: 'risk-calculator', name: 'Risk Calculator', description: 'Calculate planned risk before considering a trade.' },
    { id: 'trade-academy', name: 'Trade Academy', description: 'Learn markets, digit contracts and risk management.' },
];

const markets = ['Volatility 10 Index', 'Volatility 25 Index', 'Volatility 50 Index', 'Volatility 75 Index', 'Volatility 100 Index'];
// Additional synthetic markets are listed separately until their exact active-symbol codes are verified from Deriv.
const additionalMarkets = [
    { name: 'Boom 1000', group: 'Boom / Crash' },
    { name: 'Crash 500', group: 'Boom / Crash' },
    { name: 'Step Index', group: 'Step Indices' },
];
const contracts = ['Over / Under', 'Matches', 'Differs', 'Even / Odd'];

const freeBots = [
    { id: 'cold-zone-hunter', name: 'Cold Zone Hunter', market: 'Volatility 25 Index', contract: 'Over / Under', level: 'Intermediate', description: 'Tracks less frequent recent last digits as a research watchlist. A cold digit is not a prediction; test the rule on historical and demo data.' },
    { id: 'digit-average-flow', name: 'Digit Average Flow', market: 'Volatility 10 Index', contract: 'Matches', level: 'Beginner', description: 'Reviews the recent distribution of last digits and lets you compare a selected digit with the observed sample.' },
    { id: 'mean-reversion', name: 'Mean Reversion', market: 'Volatility 50 Index', contract: 'Even / Odd', level: 'Intermediate', description: 'A practice template for studying deviations from a rolling reference. It does not assume prices or digit outcomes must revert.' },
    ...markets.flatMap((market) =>
        contracts.map((contract) => ({
            id: market.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + contract.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            name: market.replace(' Index', '') + ' ' + contract,
            market,
            contract,
            level: contract === 'Matches' || contract === 'Differs' ? 'Intermediate' : 'Beginner',
            description: `Starter ${contract.toLowerCase()} strategy for ${market}. Review the entry rules, use demo mode first and keep strict stake limits.`,
        }))
    ),
];

const shell: CSSProperties = { minHeight: '100%', background: '#071426', color: '#eef5ff', padding: '12px clamp(10px, 2vw, 24px) 36px' };
const panel: React.CSSProperties = { background: 'linear-gradient(145deg,#12243b,#0d1b2e)', border: '1px solid #263d5a', borderRadius: 14, padding: 16, minWidth: 0, boxShadow: '0 8px 24px rgba(0,0,0,.18)' };
const field: React.CSSProperties = { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 7, padding: '11px 12px', borderRadius: 9, border: '1px solid #38516f', background: '#0a192c', color: '#f2f7ff', fontSize: 14 };
const muted: React.CSSProperties = { color: '#9fb2ca' };

const ToolsPage = () => {
    const { section = 'dashboard' } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const selectedBot = (location.state as { selectedBot?: (typeof freeBots)[number] } | null)?.selectedBot;
    const [balance, setBalance] = useState('100');
    const [riskPercent, setRiskPercent] = useState('1');
    const [stake, setStake] = useState('1');
    const [market, setMarket] = useState('Volatility 25 Index');
    const [contract, setContract] = useState('Over / Under');
    const [botSearch, setBotSearch] = useState('');
    const [botMarketFilter, setBotMarketFilter] = useState('All markets');
    const visibleBots = freeBots.filter(bot =>
        (botMarketFilter === 'All markets' || bot.market === botMarketFilter) &&
        (bot.market + ' ' + bot.contract).toLowerCase().includes(botSearch.toLowerCase())
    );
    const active = sections.find(item => item.id === section) ?? sections[0];
    const riskAmount = useMemo(() => {
        const b = Number(balance), p = Number(riskPercent);
        return Number.isFinite(b) && Number.isFinite(p) && b >= 0 && p >= 0 ? b * p / 100 : 0;
    }, [balance, riskPercent]);

    const openExisting = (hash: string) => window.location.assign('/' + hash);

    return (
        <main style={shell}>
            <div style={{ maxWidth: 1600, margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '7px 4px 14px' }}>
                    <div>
                        <div style={{ fontSize: 'clamp(21px,3vw,30px)', fontWeight: 850, letterSpacing: '.02em' }}>MBUNIFX<span style={{ color: '#159bff' }}>.PRO</span></div>
                        <div style={{ ...muted, fontSize: 10, letterSpacing: '.2em' }}>TRADING WORKSPACE</div>
                    </div>
                    <div style={{ border: '1px solid #146c50', color: '#43e2a0', background: '#082b28', borderRadius: 30, padding: '7px 12px', fontSize: 12, whiteSpace: 'nowrap' }}>● SAFE PREVIEW</div>
                </div>

                <nav aria-label='MBUNIFX main navigation' style={{ position: 'sticky', top: 0, zIndex: 20, display: 'flex', flexWrap: 'nowrap', overflowX: 'auto', overflowY: 'hidden', whiteSpace: 'nowrap', gap: 5, padding: '8px 4px', margin: '0 -4px 16px', background: '#0b1a2d', borderTop: '1px solid #294361', borderBottom: '2px solid #087ce2', scrollbarWidth: 'thin' }}>
                    {sections.map(item => (
                        <button key={item.id} onClick={() => navigate('/tools/' + item.id)} aria-current={active.id === item.id ? 'page' : undefined}
                            style={{ flex: '0 0 auto', border: active.id === item.id ? '1px solid #159bff' : '1px solid #263d59', borderRadius: 8, background: active.id === item.id ? '#0759b8' : '#13253c', color: '#f4f8ff', padding: '10px 12px', fontSize: 12, fontWeight: active.id === item.id ? 750 : 550, cursor: 'pointer' }}>
                            {item.name}
                        </button>
                    ))}
                </nav>

                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 14 }}>
                    <div><div style={{ ...muted, fontSize: 11 }}>MBUNIFX.PRO / WORKSPACE</div><h1 style={{ fontSize: 24, margin: '4px 0' }}>{active.name}</h1><p style={{ ...muted, margin: 0, fontSize: 13 }}>{active.description}</p></div>
                    <div style={{ ...muted, fontSize: 11, whiteSpace: 'nowrap' }}>Deriv connection: not connected</div>
                </div>

                {active.id === 'ai-software' ? (
                    <AIEngine />
                ) : active.id === 'free-bots' ? (
                    <section>
                        <div style={{ ...panel, marginBottom: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                                <div><div style={{ color: '#43e2a0', fontSize: 11, fontWeight: 800, letterSpacing: '.14em' }}>FREE BOT LIBRARY</div><h2 style={{ margin: '6px 0' }}>20 starter bot strategies</h2><p style={{ ...muted, margin: 0, fontSize: 12 }}>Five Volatility markets × four digit contracts. Open any idea in Bot Builder to configure it.</p></div>
                                <div style={{ color: '#43e2a0', fontWeight: 850, fontSize: 26 }}>{visibleBots.length}<span style={{ ...muted, fontSize: 11, fontWeight: 500 }}> / 20</span></div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 10, marginTop: 15 }}>
                                <label style={{ fontSize: 12 }}>Search strategies<input style={field} value={botSearch} onChange={e => setBotSearch(e.target.value)} placeholder='e.g. Volatility 25, Matches' /></label>
                                <label style={{ fontSize: 12 }}>Filter market<select style={field} value={botMarketFilter} onChange={e => setBotMarketFilter(e.target.value)}><option>All markets</option>{markets.map(m => <option key={m}>{m}</option>)}</select></label>
                            </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,245px),1fr))', gap: 12 }}>
                            {visibleBots.map(bot => (
                                <article key={bot.id} style={{ ...panel, display: 'flex', flexDirection: 'column', gap: 9 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span style={{ color: '#43e2a0', fontSize: 10, fontWeight: 800, letterSpacing: '.12em' }}>FREE TEMPLATE #{String(freeBots.indexOf(bot) + 1).padStart(2, '0')}</span><span style={{ color: '#f2c56d', fontSize: 10 }}>{bot.level}</span></div>
                                    <h3 style={{ margin: 0, fontSize: 17 }}>{bot.name}</h3>
                                    <div style={{ display: 'inline-flex', alignSelf: 'flex-start', border: '1px solid #315477', borderRadius: 20, padding: '5px 9px', color: '#8bcaff', fontSize: 11 }}>{bot.contract}</div>
                                    <p style={{ ...muted, fontSize: 12, lineHeight: 1.5, margin: '2px 0 8px', flex: 1 }}>{bot.description}</p>
                                    <button onClick={() => navigate('/tools/bot-builder', { state: { selectedBot: bot } })} style={{ ...field, marginTop: 0, border: '1px solid #087ce2', background: '#0759a8', fontWeight: 800, cursor: 'pointer' }}>LOAD THIS BOT IN BUILDER →</button>
                                </article>
                            ))}
                        </div>
                        {visibleBots.length === 0 && <div style={panel}>No strategies match that search. Try another market or contract.</div>}
                        <div style={{ ...panel, marginTop: 14, borderColor: '#76591d', background: '#302713', color: '#f8d78e', fontSize: 12 }}>
                            Important: These are starter strategy templates, not imported or verified profitable bots. They do not run automatically or place trades. Configure and test them in Deriv demo mode first; live trading remains disabled until official Deriv authorization and safety checks are complete.
                        </div>
                    </section>
                ) : active.id === 'risk-calculator' ? (
                    <section style={{ ...panel, maxWidth: 760 }}>
                        <h2 style={{ marginTop: 0 }}>Trade risk calculator</h2>
                        <p style={muted}>Plan a risk amount. This calculation does not place a trade or guarantee the actual loss.</p>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 14 }}>
                            <label>Account balance (USD)<input style={field} type='number' min='0' step='0.01' value={balance} onChange={e => setBalance(e.target.value)} /></label>
                            <label>Risk per trade (%)<input style={field} type='number' min='0' max='100' step='0.1' value={riskPercent} onChange={e => setRiskPercent(e.target.value)} /></label>
                        </div>
                        <div style={{ marginTop: 18, borderRadius: 10, padding: 16, background: '#082e35', border: '1px solid #087c83' }}><div style={muted}>Planned risk amount</div><strong style={{ fontSize: 30, color: '#44e2c0' }}>USD {riskAmount.toFixed(2)}</strong></div>
                    </section>
                ) : active.id === 'bot-builder' ? (
                    <section style={{ ...panel, maxWidth: 850 }}>
                        <h2 style={{ marginTop: 0 }}>MBUNIFX Bot Builder</h2>
                        {selectedBot ? (
                            <div style={{ border: '1px solid #087c83', background: '#082e35', borderRadius: 11, padding: 14, marginBottom: 14 }}>
                                <div style={{ color: '#43e2a0', fontSize: 10, fontWeight: 800, letterSpacing: '.12em' }}>LOADED FROM FREE BOTS</div>
                                <h3 style={{ margin: '7px 0' }}>{selectedBot.name} · {selectedBot.market}</h3>
                                <p style={{ ...muted, fontSize: 12, margin: 0 }}>{selectedBot.description}</p>
                            </div>
                        ) : <p style={muted}>Choose a Free Bot template to load its market and contract settings here, or configure a strategy in the original Deriv Bot Builder.</p>}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(190px,1fr))', gap: 12, marginBottom: 14 }}>
                            <label style={{ fontSize: 12 }}>Selected market<select style={field} value={selectedBot?.market ?? market} onChange={e => setMarket(e.target.value)}>{markets.map(m => <option key={m}>{m}</option>)}</select></label>
                            <label style={{ fontSize: 12 }}>Contract type<select style={field} value={selectedBot?.contract ?? contract} onChange={e => setContract(e.target.value)}>{contracts.map(x => <option key={x}>{x}</option>)}</select></label>
                        </div>
                        <div style={{ borderRadius: 10, padding: 12, background: '#302713', border: '1px solid #76591d', color: '#f8d78e', fontSize: 12, marginBottom: 14 }}>This loads the strategy selection only. It does not create a Deriv XML bot, connect an account, or place trades automatically. Review and test inside Deriv demo first.</div>
                        <button onClick={() => openExisting('#bot_builder')} style={{ ...field, marginTop: 0, border: '1px solid #087ce2', background: '#0759a8', fontWeight: 800, cursor: 'pointer' }}>OPEN ORIGINAL DERIV BOT BUILDER →</button>
                    </section>
                ) : active.id === 'charts' ? (
                    <section style={panel}><h2>Deriv Charts</h2><p style={muted}>Open the chart workspace already included in the project.</p><button onClick={() => openExisting('#chart')} style={field}>Open Charts</button></section>
                ) : (
                    <>
                    {active.id === 'dashboard' && (
                        <section style={{ marginBottom: 14 }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                                <div><div style={{ ...muted, fontSize: 10, letterSpacing: '.2em' }}>QUICK ACTIONS</div><h2 style={{ margin: '4px 0 0', fontSize: 18 }}>Welcome to your workspace</h2></div>
                                <span style={{ color: '#41dfac', fontSize: 11 }}>● SAFE PREVIEW</span>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(145px,1fr))', gap: 10 }}>
                                {[
                                    { id: 'bot-builder', icon: '🧩', title: 'Pakia Bot', note: 'Open the existing Deriv Bot Builder', accent: '#ff7958' },
                                    { id: 'free-bots', icon: '🤖', title: 'Free Bots', note: 'Cold Zone Hunter and more templates', accent: '#25d99a' },
                                    { id: 'manual-trade', icon: '✍️', title: 'Manual Trader', note: 'Prepare a trade for your review', accent: '#45a5ff' },
                                    { id: 'bulk-trader', icon: '📦', title: 'Bulk Trader', note: 'Prepare multiple trade ideas', accent: '#f3c34f' },
                                ].map(card => (
                                    <button key={card.id} onClick={() => navigate('/tools/' + card.id)} style={{ textAlign: 'left', minHeight: 112, padding: 14, borderRadius: 13, border: '1px solid #2c4665', borderTop: '3px solid ' + card.accent, background: 'linear-gradient(145deg,#142941,#0b1a2c)', color: '#f2f7ff', cursor: 'pointer' }}>
                                        <div style={{ fontSize: 23 }}>{card.icon}</div><div style={{ fontWeight: 800, marginTop: 8 }}>{card.title}</div><div style={{ ...muted, fontSize: 11, marginTop: 4 }}>{card.note}</div><div style={{ color: card.accent, fontSize: 11, fontWeight: 800, marginTop: 10 }}>OPEN →</div>
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}
                    {active.id === 'dashboard' && (
                        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(165px,1fr))', gap: 10, marginBottom: 14 }}>
                            {[
                                { title: 'Account balance', value: 'Connect Deriv to view', note: 'No demo or real balance is fabricated' },
                                { title: 'Deriv API', value: 'Not connected', note: 'Official account authorization required' },
                                { title: 'Order placement', value: 'Disabled', note: 'Manual review only in this preview' },
                                { title: 'Volatility markets', value: '5 supported', note: 'R_10 · R_25 · R_50 · R_75 · R_100' },
                            ].map(item => (
                                <article key={item.title} style={{ ...panel, padding: 13 }}>
                                    <div style={{ ...muted, fontSize: 11 }}>{item.title}</div>
                                    <div style={{ color: '#43e2a0', fontSize: 17, fontWeight: 850, margin: '7px 0 4px' }}>{item.value}</div>
                                    <div style={{ ...muted, fontSize: 10, lineHeight: 1.45 }}>{item.note}</div>
                                </article>
                            ))}
                        </section>
                    )}
                    {active.id === 'dashboard' && (
                        <section style={{ marginBottom: 14 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
                                <div><div style={{ color: '#43e2a0', fontSize: 10, fontWeight: 800, letterSpacing: '.16em' }}>MARKET WATCH</div><h2 style={{ margin: '5px 0 10px', fontSize: 18 }}>Masoko ya Synthetics</h2></div>
                                <span style={{ ...muted, fontSize: 11 }}>Telezesha kuona masoko</span>
                            </div>
                            <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 8 }}>
                                {[...markets.map(name => ({ name, detail: 'Volatility Index', state: 'Feed pending' })), ...additionalMarkets.map(item => ({ name: item.name, detail: item.group, state: 'Symbol verification pending' }))].map(item => (
                                    <article key={item.name} style={{ ...panel, flex: '0 0 155px', padding: 13, textAlign: 'center' }}>
                                        <div style={{ color: '#43e2a0', fontSize: 14, fontWeight: 850 }}>{item.name}</div>
                                        <div style={{ ...muted, fontSize: 11, marginTop: 5 }}>{item.detail}</div>
                                        <div style={{ color: '#f2c56d', fontSize: 10, marginTop: 9 }}>{item.state}</div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    )}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 12, alignItems: 'start' }}>
                        <aside style={{ display: 'grid', gap: 12 }}>
                            <section style={panel}>
                                <h3 style={{ margin: '0 0 12px' }}>Markets</h3>
                                <div style={{ color: '#43e2a0', fontSize: 10, fontWeight: 800, letterSpacing: '.12em', marginBottom: 4 }}>VOLATILITY INDICES</div>
                                {markets.map(name => <div key={name} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '11px 0', borderBottom: '1px solid #263b56', fontSize: 12 }}><span>{name}</span><span style={muted}>Waiting for feed</span></div>)}
                                <div style={{ color: '#8bcaff', fontSize: 10, fontWeight: 800, letterSpacing: '.12em', margin: '14px 0 4px' }}>OTHER SYNTHETIC MARKETS</div>
                                {additionalMarkets.map(item => <div key={item.name} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, padding: '10px 0', borderBottom: '1px solid #263b56', fontSize: 12 }}><span>{item.name}</span><span style={muted}>Symbol check pending</span></div>)}
                            </section>
                            <section style={{ ...panel, background: 'linear-gradient(135deg,#152b48,#10223a)' }}><div style={{ color: '#36aaff', fontWeight: 800 }}>CASHRUSH NITRO · ARCADE RACING</div><p style={{ ...muted, fontSize: 12 }}>Launch the playable racing prototype inside MBUNIFX.PRO. The $5.00 SIM USD practice wallet is not real money; the proposed $5 deposit remains disabled.</p><button onClick={() => window.location.assign(`${isPreviewMode() ? PREVIEW_BASE_PATH : ''}/cashrush/index.html`)} style={{ ...field, marginTop: 0, border: '1px solid #087ce2', background: '#0759a8', fontWeight: 800, cursor: 'pointer' }}>PLAY CASHRUSH NITRO →</button></section>
                        </aside>

                        <section style={{ ...panel, minHeight: 300 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}><h2 style={{ margin: 0 }}>{active.id === 'dashboard' ? 'Trading overview' : active.name}</h2><span style={{ color: '#f7c66b', fontSize: 11 }}>LIVE FEED NOT CONNECTED</span></div>
                            <p style={muted}>Choose a Volatility market and contract. No live prices, predictions, confidence scores or results are invented.</p>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(125px,1fr))', gap: 8, margin: '16px 0' }}>
                                {markets.map(name => <button key={name} onClick={() => setMarket(name)} style={{ padding: 12, borderRadius: 9, border: market === name ? '1px solid #159bff' : '1px solid #304762', background: market === name ? '#10477f' : '#102139', color: '#f2f7ff', cursor: 'pointer', fontSize: 12 }}>{name.replace(' Index','')}</button>)}
                            </div>
                            <h3 style={{ marginBottom: 9 }}>DIGITS 0–9</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,minmax(0,1fr))', gap: 7 }}>
                                {Array.from({ length: 10 }, (_, digit) => <div key={digit} style={{ textAlign: 'center', border: '1px solid #304763', background: '#0b1b30', borderRadius: 8, padding: '12px 4px', fontSize: 23, fontWeight: 800 }}>{digit}</div>)}
                            </div>
                            <div style={{ marginTop: 15, padding: 12, borderRadius: 9, background: '#0b1b30', border: '1px solid #263d59' }}><strong>Digit analysis</strong><p style={{ ...muted, margin: '5px 0 0', fontSize: 12 }}>Waiting for verified Deriv tick data. Digit frequency and history will appear after the official feed is connected.</p></div>
                        </section>

                        <aside style={panel}>
                            <h3 style={{ margin: '0 0 12px' }}>Trade panel</h3>
                            <label style={{ fontSize: 12 }}>Market<select style={field} value={market} onChange={e => setMarket(e.target.value)}>{markets.map(m => <option key={m}>{m}</option>)}</select></label>
                            <label style={{ display: 'block', marginTop: 12, fontSize: 12 }}>Contract type<select style={field} value={contract} onChange={e => setContract(e.target.value)}>{contracts.map(c => <option key={c}>{c}</option>)}</select></label>
                            <label style={{ display: 'block', marginTop: 12, fontSize: 12 }}>Planned stake (USD)<input style={field} type='number' min='0' step='0.01' value={stake} onChange={e => setStake(e.target.value)} /></label>
                            <div style={{ marginTop: 14, padding: 12, borderRadius: 9, background: '#352a13', border: '1px solid #76591d', color: '#f8d78e', fontSize: 12 }}>Safe preview only. Trade execution is disabled until official Deriv authorization and safeguards are configured.</div>
                        </aside>
                    </div>
                    </>
                )}
                <footer style={{ textAlign: 'center', color: '#9fb2ca', fontSize: 11, padding: '24px 8px 8px', borderTop: '1px solid #263d59', marginTop: 20 }}>
                    © 2026 MBUNIFX.PRO. All rights reserved. Market data and trading features are shown only when verified connections are available.
                </footer>
            </div>
        </main>
    );
};

export default ToolsPage;
