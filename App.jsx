import { useState, useRef, useCallback } from "react";

// ===== DATA =====
const SERVICES = [
  { name: "ネコポス", price: 210, type: "small",
    check: (h,w,d) => { const s=[h,w,d].sort((a,b)=>b-a); return s[0]<=34&&(h+w+d)<=60&&s[2]<=3; } },
  { name: "宅急便コンパクト（専用BOX）", price: 450, type: "small",
    check: (h,w,d) => { const lo=Math.max(h,w),sh=Math.min(h,w); return lo<=25&&sh<=20&&d<=5; } },
  { name: "宅急便コンパクト（薄型BOX）", price: 450, type: "small",
    check: (h,w,d) => { const lo=Math.max(h,w),sh=Math.min(h,w); return lo<=34&&sh<=24.8&&d<=5; } },
  { name: "宅急便 60サイズ",  price: 750,  type: "medium", check:(h,w,d)=>(h+w+d)<=60 },
  { name: "宅急便 80サイズ",  price: 850,  type: "medium", check:(h,w,d)=>(h+w+d)<=80 },
  { name: "宅急便 100サイズ", price: 1050, type: "medium", check:(h,w,d)=>(h+w+d)<=100 },
  { name: "宅急便 120サイズ", price: 1200, type: "large",  check:(h,w,d)=>(h+w+d)<=120 },
  { name: "宅急便 140サイズ", price: 1450, type: "large",  check:(h,w,d)=>(h+w+d)<=140 },
  { name: "宅急便 160サイズ", price: 1700, type: "large",  check:(h,w,d)=>(h+w+d)<=160 },
  { name: "宅急便 180サイズ", price: 2100, type: "large",  check:(h,w,d)=>(h+w+d)<=180 },
  { name: "宅急便 200サイズ", price: 2500, type: "large",  check:(h,w,d)=>(h+w+d)<=200 },
];

const PRESETS = [
  { label:"ネコポス", price:210, size:"3辺計60cm/厚3cm", type:"small" },
  { label:"宅急便コンパクト", price:450, size:"専用BOX使用", type:"small" },
  { label:"宅急便 60", price:750, size:"〜60サイズ/2kg", type:"medium" },
  { label:"宅急便 80", price:850, size:"〜80サイズ/5kg", type:"medium" },
  { label:"宅急便 100", price:1050, size:"〜100サイズ/10kg", type:"medium" },
  { label:"宅急便 120", price:1200, size:"〜120サイズ/15kg", type:"large" },
  { label:"宅急便 140", price:1450, size:"〜140サイズ/20kg", type:"large" },
  { label:"宅急便 160", price:1700, size:"〜160サイズ/25kg", type:"large" },
  { label:"宅急便 180", price:2100, size:"〜180サイズ/30kg", type:"large" },
  { label:"宅急便 200", price:2500, size:"〜200サイズ/30kg", type:"large" },
];

const TIPS = {
  small: {
    title: "📮 薄型・小型便（ネコポス・宅急便コンパクト）の梱包",
    items: [
      { icon:"💧", text:"水濡れ防止にOPP袋に入れてからダンボール封筒へ。雨の日でも安心です。" },
      { icon:"📏", text:"ネコポスは3辺合計60cm以内・長辺34cm以内・厚さ3cm以内。必ず測ってから発送しましょう。" },
      { icon:"📦", text:"クッション封筒を使うと形が崩れにくく、見た目もきれいです。" },
      { icon:"✍️", text:"宛先はQRコードで印字。手書きの場合は油性ペンを使いましょう。" },
      { icon:"🔁", text:"折り曲げ厳禁な商品（CD・カード等）は「折り曲げ厳禁」シールを貼ると親切です。" },
    ]
  },
  medium: {
    title: "📦 中型便（60〜100サイズ）の梱包",
    items: [
      { icon:"🫧", text:"プチプチで商品全体をしっかり包みます。特に角・突起部分を念入りに。" },
      { icon:"📦", text:"段ボールは商品より一回り大きいものを選び、上下左右に5cm程度のゆとりを。" },
      { icon:"🪣", text:"隙間には新聞紙・ペーパークッションを詰めて、中で動かないようにします。" },
      { icon:"🏷️", text:"「ワレモノ注意」「天地無用」など取り扱い指示シールを貼りましょう。" },
      { icon:"🔐", text:"テープはH字貼りでしっかり補強。重さがある場合は厚手テープを推奨。" },
    ]
  },
  large: {
    title: "🚛 大型便（120〜200サイズ）の梱包",
    items: [
      { icon:"🫧", text:"プチプチは二重巻きが基本。重い商品ほど衝撃が大きいため念入りな保護が必要です。" },
      { icon:"📦", text:"段ボールは厚口（W段・二重）を使用。薄いと輸送中に破れる場合があります。" },
      { icon:"🪣", text:"緩衝材をたっぷり使い、商品が中で一切動かない状態にしましょう。" },
      { icon:"🏋️", text:"重量の重いものは底を二重テープで、四隅を補強テープで留めると安心です。" },
      { icon:"📷", text:"梱包後に写真を撮っておくと、万が一の破損トラブル時の証拠になります。" },
    ]
  }
};

const RAKURAKU_TABLE = [
  { name:"ネコポス", limit:"3辺合計60cm以内 / 長辺34cm以内 / 厚3cm以内", weight:"〜1kg", price:210 },
  { name:"宅急便コンパクト（薄型BOX）", limit:"縦24.8cm×横34cm / 厚5cm以内", weight:"−", price:450 },
  { name:"宅急便コンパクト（専用BOX）", limit:"縦20cm×横25cm / 厚5cm以内", weight:"−", price:450 },
  { name:"宅急便 60", limit:"3辺合計60cm以内", weight:"〜2kg", price:750 },
  { name:"宅急便 80", limit:"3辺合計80cm以内", weight:"〜5kg", price:850 },
  { name:"宅急便 100", limit:"3辺合計100cm以内", weight:"〜10kg", price:1050 },
  { name:"宅急便 120", limit:"3辺合計120cm以内", weight:"〜15kg", price:1200 },
  { name:"宅急便 140", limit:"3辺合計140cm以内", weight:"〜20kg", price:1450 },
  { name:"宅急便 160", limit:"3辺合計160cm以内", weight:"〜25kg", price:1700 },
  { name:"宅急便 180 ※1", limit:"3辺合計180cm以内", weight:"〜30kg", price:2100 },
  { name:"宅急便 200 ※1", limit:"3辺合計200cm以内", weight:"〜30kg", price:2500 },
];

const CONDITIONS = ["新品・未使用","未使用に近い","目立った傷や汚れなし","やや傷や汚れあり","傷や汚れあり","全体的に状態が悪い"];
const CATEGORIES = ["ファッション","家電・スマホ","おもちゃ・ゲーム","本・漫画","スポーツ・アウトドア","コスメ・美容","インテリア・住まい","ハンドメイド","その他"];

// ===== COLORS & STYLES =====
const C = {
  bg:"#0F0F12", surface:"#1A1A20", surface2:"#22222A", surface3:"#2C2C36",
  border:"#333340", text:"#F2F2F7", text2:"#AEAEB8", text3:"#636370",
  accent:"#FF6B35", red:"#FF3B30", green:"#34C759", blue:"#007AFF", orange:"#FF9500", purple:"#AF52DE"
};

const s = {
  page:{ background:C.bg, minHeight:"100vh", fontFamily:"'Noto Sans JP',sans-serif", color:C.text, paddingBottom:60 },
  header:{ background:"linear-gradient(135deg,#FF6B35 0%,#FF3B30 50%,#C0392B 100%)", padding:"28px 32px 24px", position:"relative", overflow:"hidden" },
  headerInner:{ maxWidth:1100, margin:"0 auto", position:"relative" },
  h1:{ fontSize:24, fontWeight:900, color:"#fff", letterSpacing:-0.5, margin:0 },
  sub:{ fontSize:13, color:"rgba(255,255,255,0.75)", marginTop:4 },
  main:{ maxWidth:1100, margin:"0 auto", padding:"24px 20px 0" },
  grid2:{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 },
  card:{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:16, padding:24 },
  cardTitle:{ fontSize:11, fontWeight:700, letterSpacing:1.5, textTransform:"uppercase", color:C.text3, marginBottom:16, display:"flex", alignItems:"center", gap:8 },
  label:{ display:"block", fontSize:12, fontWeight:700, color:C.text2, marginBottom:6 },
  inputRow:{ display:"flex", alignItems:"center" },
  prefix:{ background:C.surface3, border:`1px solid ${C.border}`, borderRight:"none", borderRadius:"10px 0 0 10px", padding:"0 12px", height:48, display:"flex", alignItems:"center", fontSize:16, fontWeight:700, color:C.text3, fontFamily:"'DM Mono',monospace" },
  numInput:{ flex:1, background:C.surface2, border:`1px solid ${C.border}`, borderRadius:"0 10px 10px 0", padding:"0 14px", height:48, fontSize:18, fontWeight:700, color:C.text, fontFamily:"'DM Mono',monospace", outline:"none", width:"100%" },
  sizeGrid:{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:12 },
  sizeWrap:{ display:"flex", alignItems:"center", background:C.surface2, border:`1.5px solid ${C.border}`, borderRadius:10, overflow:"hidden" },
  sizeInput:{ flex:1, background:"transparent", border:"none", padding:"0 8px", height:42, fontSize:16, fontWeight:700, color:C.text, fontFamily:"'DM Mono',monospace", outline:"none", width:"100%", minWidth:0 },
  sizeUnit:{ padding:"0 8px 0 2px", fontSize:11, fontWeight:700, color:C.text3, whiteSpace:"nowrap" },
  presetGrid:{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:12 },
  feeBreak:{ background:C.surface3, borderRadius:10, padding:14, marginTop:8 },
  feeRow:{ display:"flex", justifyContent:"space-between", alignItems:"center", fontSize:12, padding:"4px 0", color:C.text2, borderBottom:`1px solid ${C.border}` },
  tabs:{ display:"flex", gap:6, marginBottom:14, flexWrap:"wrap" },
  table:{ width:"100%", borderCollapse:"collapse", fontSize:12 },
  th:{ background:C.surface3, padding:"8px 10px", textAlign:"left", fontWeight:700, fontSize:11, color:C.text2, borderBottom:`1px solid ${C.border}` },
  td:{ padding:"8px 10px", borderBottom:`1px solid rgba(51,51,64,0.5)`, color:C.text },
  tipsPanel:{ background:C.surface2, borderRadius:12, padding:16, borderLeft:`3px solid ${C.accent}` },
  tipItem:{ display:"flex", alignItems:"flex-start", gap:8, padding:"6px 0", borderBottom:`1px solid ${C.border}`, fontSize:13, color:C.text2, lineHeight:1.5 },
  textInput:{ width:"100%", background:C.surface2, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 14px", fontSize:14, fontWeight:600, color:C.text, fontFamily:"'Noto Sans JP',sans-serif", outline:"none" },
  select:{ width:"100%", background:C.surface2, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"10px 14px", fontSize:14, fontWeight:600, color:C.text, fontFamily:"'Noto Sans JP',sans-serif", outline:"none", cursor:"pointer" },
  textarea:{ width:"100%", background:C.surface2, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"12px 14px", fontSize:13, color:C.text, fontFamily:"'Noto Sans JP',sans-serif", outline:"none", resize:"vertical", lineHeight:1.7 },
};

// ===== SHARED COMPONENTS =====
function Btn({ onClick, color="accent", children, disabled, style={} }) {
  const base = { height:44, padding:"0 16px", borderRadius:10, border:"none", cursor:"pointer", fontSize:13, fontWeight:700, display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap", transition:"all 0.15s", fontFamily:"'Noto Sans JP',sans-serif", ...style };
  const colors = {
    accent:{ background:C.accent, color:"#fff" },
    blue:{ background:C.blue, color:"#fff" },
    surface:{ background:C.surface3, color:C.text2, border:`1.5px solid ${C.border}` },
    green:{ background:C.green, color:"#fff" },
    purple:{ background:C.purple, color:"#fff" },
  };
  return <button style={{ ...base, ...colors[color], opacity:disabled?0.5:1 }} onClick={onClick} disabled={disabled}>{children}</button>;
}

function Spinner() {
  return <span style={{ display:"inline-block", width:14, height:14, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.7s linear infinite" }} />;
}

function NoteBox({ children, color="accent" }) {
  return <div style={{ fontSize:11, color:C.text3, marginTop:10, padding:"8px 12px", background:C.surface3, borderRadius:8, borderLeft:`3px solid ${C[color]||C.accent}` }}>{children}</div>;
}

// ===== MARKET SECTION =====
function MarketSection({ onApplyPrice }) {
  const [query, setQuery] = useState("");
  const [imageB64, setImageB64] = useState(null);
  const [imageMediaType, setImageMediaType] = useState("image/jpeg");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImageMediaType(file.type || "image/jpeg");
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      setPreviewUrl(dataUrl);
      setImageB64(dataUrl.split(",")[1]);
      setResult(null); setError(null);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImageB64(null); setPreviewUrl(null); setResult(null); setError(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const analyze = async () => {
    if (!query.trim() && !imageB64) { setError("商品名を入力するか、商品写真をアップロードしてください。"); return; }
    setLoading(true); setResult(null); setError(null);
    const userContent = [];
    if (imageB64) userContent.push({ type:"image", source:{ type:"base64", media_type:imageMediaType, data:imageB64 } });
    userContent.push({ type:"text", text: imageB64
      ? `この商品のメルカリ相場を教えてください。${query ? "商品名のヒント："+query : ""}`
      : `「${query}」のメルカリ相場を教えてください。`
    });
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          system:`あなたはメルカリの出品相場に詳しい日本語アシスタントです。以下のJSON形式のみで回答してください（コードブロック不要）：{"productName":"商品名","condition":"状態","priceMin":最安値整数,"priceMax":最高値整数,"priceSuggested":推奨価格整数,"reason":"根拠1〜2文","tips":"出品ポイント1文"}`,
          messages:[{ role:"user", content:userContent }]
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const raw = data.content.map(c=>c.text||"").join("").replace(/```json|```/g,"").trim();
      const parsed = JSON.parse(raw);
      setResult(parsed);
      if (parsed.productName && !query) setQuery(parsed.productName);
    } catch(e) { setError("分析に失敗しました："+e.message); }
    finally { setLoading(false); }
  };

  const openMercari = (type, q) => {
    const keyword = (q || result?.productName || query).trim();
    if (!keyword) { setError("商品名を入力してください。"); return; }
    const status = type==="sold" ? "sold_out" : "on_sale";
    window.open(`https://jp.mercari.com/search?keyword=${encodeURIComponent(keyword)}&status=${status}`, "_blank");
  };

  return (
    <div style={{ background:`linear-gradient(135deg,rgba(255,107,53,0.08),rgba(0,122,255,0.08))`, border:`1.5px solid ${C.accent}`, borderRadius:16, padding:24, marginBottom:20 }}>
      <div style={s.cardTitle}><span style={{fontSize:16}}>🔍</span> 商品の相場金額を調べる</div>

      {previewUrl ? (
        <div style={{ position:"relative", marginBottom:12 }}>
          <img src={previewUrl} alt="preview" style={{ width:"100%", maxHeight:200, objectFit:"contain", borderRadius:10, border:`1.5px solid ${C.border}` }} />
          <button onClick={clearImage} style={{ position:"absolute", top:6, right:6, background:"rgba(0,0,0,0.7)", color:"#fff", border:"none", borderRadius:"50%", width:26, height:26, cursor:"pointer", fontSize:14, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
      ) : (
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={e=>{e.preventDefault();setDragOver(true)}}
          onDragLeave={()=>setDragOver(false)}
          onDrop={e=>{e.preventDefault();setDragOver(false);handleFile(e.dataTransfer.files[0])}}
          style={{ border:`2px dashed ${dragOver?C.accent:C.border}`, borderRadius:12, padding:20, textAlign:"center", cursor:"pointer", marginBottom:12, background:dragOver?`rgba(255,107,53,0.06)`:C.surface2, transition:"all 0.2s" }}
        >
          <input ref={fileRef} type="file" accept="image/*" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])} />
          <div style={{fontSize:28,marginBottom:6}}>📷</div>
          <div style={{fontSize:13,color:C.text2}}><span style={{color:C.accent,fontWeight:700}}>商品写真をアップロード</span><br/>クリックまたはドラッグ＆ドロップ<br/><span style={{fontSize:11,color:C.text3}}>AIが商品を認識して相場を推定します</span></div>
        </div>
      )}

      <div style={{display:"flex",gap:8,marginBottom:10,flexWrap:"wrap"}}>
        <input value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>e.key==="Enter"&&analyze()} placeholder="商品名を入力（例：Nintendo Switch）"
          style={{ flex:1, minWidth:180, background:C.surface2, border:`1.5px solid ${C.border}`, borderRadius:10, padding:"0 14px", height:44, fontSize:15, fontWeight:600, color:C.text, outline:"none", fontFamily:"'Noto Sans JP',sans-serif" }} />
        <Btn onClick={analyze} disabled={loading} color="accent">{loading?<><Spinner/> 分析中...</>:<><span>🤖</span>AI相場分析</>}</Btn>
      </div>

      <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:result||error?12:0}}>
        <Btn onClick={()=>openMercari("sold")} color="surface" style={{fontSize:12,height:38}}>📦 売り切れ相場を見る</Btn>
        <Btn onClick={()=>openMercari("all")} color="surface" style={{fontSize:12,height:38}}>🛒 出品中の価格を見る</Btn>
      </div>

      {error && <div style={{background:"rgba(255,59,48,0.12)",border:`1.5px solid ${C.red}`,borderRadius:10,padding:"10px 14px",fontSize:13,color:C.red,marginTop:8}}>❌ {error}</div>}

      {result && (
        <div style={{background:C.surface2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:16,marginTop:8}}>
          <div style={{fontSize:11,fontWeight:700,color:C.text3,letterSpacing:1,textTransform:"uppercase",marginBottom:10}}>🤖 AI分析結果</div>
          <div style={{marginBottom:8}}>
            <span style={{fontSize:15,fontWeight:700,color:C.text}}>{result.productName}</span>
            {result.condition&&<span style={{marginLeft:8,fontSize:11,color:C.text3,background:C.surface3,padding:"2px 8px",borderRadius:5}}>{result.condition}</span>}
          </div>
          <div style={{marginBottom:6}}><span style={{fontSize:12,color:C.text3}}>相場：</span><span style={{fontSize:18,fontWeight:900,color:C.green,fontFamily:"'DM Mono',monospace"}}>¥{result.priceMin.toLocaleString()} 〜 ¥{result.priceMax.toLocaleString()}</span></div>
          <div style={{marginBottom:10}}><span style={{fontSize:12,color:C.text3}}>おすすめ出品価格：</span><span style={{fontSize:24,fontWeight:900,color:C.green,fontFamily:"'DM Mono',monospace"}}>¥{result.priceSuggested.toLocaleString()}</span></div>
          <div style={{fontSize:12,color:C.text2,background:C.surface3,padding:"8px 10px",borderRadius:8,marginBottom:6}}>💡 {result.reason}</div>
          <div style={{fontSize:12,color:C.text2,marginBottom:12}}>🏷️ {result.tips}</div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            <Btn color="green" onClick={()=>onApplyPrice(result.priceSuggested)} style={{fontSize:12,height:38}}>✅ この価格を販売価格に反映</Btn>
            <Btn color="surface" onClick={()=>openMercari("sold",result.productName)} style={{fontSize:12,height:38}}>📦 売り切れ相場を確認</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== DISCOUNT SIMULATOR =====
function DiscountSimulator({ sellPrice, costPrice, shippingFee, fee }) {
  const [discountPrice, setDiscountPrice] = useState("");

  const dp = discountPrice === "" ? 0 : parseInt(discountPrice, 10) || 0;
  const discountFee   = Math.floor(dp * 0.1);
  const discountProfit = dp - discountFee - shippingFee - costPrice;
  const discountMargin = dp > 0 ? (discountProfit / dp * 100) : 0;

  const origProfit = sellPrice - fee - shippingFee - costPrice;
  const origMargin = sellPrice > 0 ? (origProfit / sellPrice * 100) : 0;

  const diff        = dp > 0 ? discountProfit - origProfit : null;
  const hasDiscount = dp > 0;

  const profitColor  = (p, m) => p < 0 ? C.red : p < 500 ? C.orange : C.green;
  const marginColor  = (m)    => m < 0 ? C.red : m < 20  ? C.orange : C.green;
  const showWarn     = hasDiscount && (discountProfit < 500 || discountMargin < 20);

  const StatBox = ({ label, value, sub, valueColor, dim }) => (
    <div style={{
      background: dim ? "rgba(0,0,0,0.2)" : C.surface3,
      borderRadius:10, padding:"14px 16px", flex:1, minWidth:0,
      opacity: dim ? 0.6 : 1,
    }}>
      <div style={{fontSize:11,fontWeight:700,color:C.text3,marginBottom:6}}>{label}</div>
      <div style={{fontSize:24,fontWeight:900,fontFamily:"'DM Mono',monospace",color:valueColor||C.text}}>{value}</div>
      {sub && <div style={{fontSize:11,color:C.text3,marginTop:3}}>{sub}</div>}
    </div>
  );

  return (
    <div style={{
      background:`linear-gradient(135deg,rgba(255,107,53,0.06),rgba(175,82,222,0.06))`,
      border:`1.5px solid ${C.border}`, borderRadius:16, padding:24, marginTop:20,
    }}>
      <div style={s.cardTitle}><span style={{fontSize:16}}>📉</span> 値下げシミュレーター</div>

      {/* Input row */}
      <div style={{display:"flex",gap:16,alignItems:"flex-end",marginBottom:20,flexWrap:"wrap"}}>
        <div style={{flex:"0 0 220px"}}>
          <label style={s.label}>値下げ後の販売価格</label>
          <div style={s.inputRow}>
            <div style={s.prefix}>¥</div>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={discountPrice}
              onChange={e => {
                const raw = e.target.value.replace(/[^0-9]/g,"");
                setDiscountPrice(raw === "" ? "" : String(parseInt(raw, 10)));
              }}
              placeholder={sellPrice > 0 ? String(sellPrice) : "0"}
              style={s.numInput}
            />
          </div>
        </div>
        <div style={{fontSize:13,color:C.text3,paddingBottom:12}}>
          ← 送料・仕入れ値は利益計算機から自動引き継ぎ
        </div>
      </div>

      {/* Comparison table */}
      <div style={{display:"grid",gridTemplateColumns:"1fr auto 1fr",gap:12,alignItems:"stretch"}}>

        {/* Before */}
        <div style={{background:C.surface2,borderRadius:12,padding:16,border:`1.5px solid ${C.border}`}}>
          <div style={{fontSize:11,fontWeight:700,color:C.text3,letterSpacing:1,marginBottom:12}}>
            📌 値下げ前
          </div>
          <div style={{display:"flex",gap:8,marginBottom:10}}>
            <StatBox label="販売価格" value={`¥${sellPrice.toLocaleString()}`} />
          </div>
          <div style={{display:"flex",gap:8}}>
            <StatBox
              label="手取り利益"
              value={`¥${origProfit.toLocaleString()}`}
              valueColor={profitColor(origProfit, origMargin)}
            />
            <StatBox
              label="利益率"
              value={`${origMargin.toFixed(1)}%`}
              valueColor={marginColor(origMargin)}
            />
          </div>
          {/* mini breakdown */}
          <div style={{marginTop:10,fontSize:11,color:C.text3,borderTop:`1px solid ${C.border}`,paddingTop:8,display:"flex",flexDirection:"column",gap:2}}>
            <div style={{display:"flex",justifyContent:"space-between"}}><span>手数料（10%）</span><span style={{color:C.red}}>−¥{fee.toLocaleString()}</span></div>
            <div style={{display:"flex",justifyContent:"space-between"}}><span>送料</span><span style={{color:C.red}}>−¥{shippingFee.toLocaleString()}</span></div>
            <div style={{display:"flex",justifyContent:"space-between"}}><span>仕入れ値</span><span style={{color:C.red}}>−¥{costPrice.toLocaleString()}</span></div>
          </div>
        </div>

        {/* Arrow */}
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:6}}>
          <div style={{fontSize:22,color:hasDiscount?C.accent:C.text3}}>→</div>
          {diff !== null && (
            <div style={{
              fontSize:12, fontWeight:900, fontFamily:"'DM Mono',monospace",
              color: diff >= 0 ? C.green : C.red,
              background: diff >= 0 ? "rgba(52,199,89,0.12)" : "rgba(255,59,48,0.12)",
              border:`1px solid ${diff>=0?C.green:C.red}`,
              borderRadius:8, padding:"4px 8px", whiteSpace:"nowrap",
            }}>
              {diff >= 0 ? "+" : ""}¥{diff.toLocaleString()}
            </div>
          )}
        </div>

        {/* After */}
        <div style={{
          background:C.surface2, borderRadius:12, padding:16,
          border:`1.5px solid ${hasDiscount ? (showWarn ? C.red : C.accent) : C.border}`,
          transition:"border-color 0.3s",
          opacity: hasDiscount ? 1 : 0.4,
        }}>
          <div style={{fontSize:11,fontWeight:700,color:hasDiscount?(showWarn?C.red:C.accent):C.text3,letterSpacing:1,marginBottom:12}}>
            {hasDiscount ? (showWarn ? "⚠️ 値下げ後" : "✅ 値下げ後") : "📉 値下げ後"}
          </div>
          <div style={{display:"flex",gap:8,marginBottom:10}}>
            <StatBox
              label="販売価格"
              value={hasDiscount ? `¥${dp.toLocaleString()}` : "−"}
              dim={!hasDiscount}
            />
          </div>
          <div style={{display:"flex",gap:8}}>
            <StatBox
              label="手取り利益"
              value={hasDiscount ? `¥${discountProfit.toLocaleString()}` : "−"}
              valueColor={hasDiscount ? profitColor(discountProfit, discountMargin) : C.text3}
              dim={!hasDiscount}
            />
            <StatBox
              label="利益率"
              value={hasDiscount ? `${discountMargin.toFixed(1)}%` : "−"}
              valueColor={hasDiscount ? marginColor(discountMargin) : C.text3}
              dim={!hasDiscount}
            />
          </div>
          {hasDiscount && (
            <div style={{marginTop:10,fontSize:11,color:C.text3,borderTop:`1px solid ${C.border}`,paddingTop:8,display:"flex",flexDirection:"column",gap:2}}>
              <div style={{display:"flex",justifyContent:"space-between"}}><span>手数料（10%）</span><span style={{color:C.red}}>−¥{discountFee.toLocaleString()}</span></div>
              <div style={{display:"flex",justifyContent:"space-between"}}><span>送料</span><span style={{color:C.red}}>−¥{shippingFee.toLocaleString()}</span></div>
              <div style={{display:"flex",justifyContent:"space-between"}}><span>仕入れ値</span><span style={{color:C.red}}>−¥{costPrice.toLocaleString()}</span></div>
            </div>
          )}
        </div>
      </div>

      {/* Warning */}
      {showWarn && (
        <div style={{marginTop:14,background:"rgba(255,59,48,0.10)",border:`1.5px solid ${C.red}`,borderRadius:10,padding:"12px 16px",display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:22}}>⚠️</span>
          <div>
            <div style={{fontSize:13,fontWeight:700,color:C.red,marginBottom:2}}>この値下げ価格では利益が薄すぎます</div>
            <div style={{fontSize:12,color:C.text2}}>
              {[discountProfit<500&&`手取り利益 ¥${discountProfit.toLocaleString()} が500円未満`,discountMargin<20&&`利益率 ${discountMargin.toFixed(1)}% が20%未満`].filter(Boolean).join("　/　")}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== LISTING TEXT GENERATOR =====
function ListingGenerator() {
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [features, setFeatures] = useState("");
  const [defects, setDefects] = useState("");
  const [extras, setExtras] = useState("");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(null);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [tone, setTone] = useState("friendly");

  const generate = async () => {
    if (!productName.trim()) { setError("商品名を入力してください。"); return; }
    setLoading(true); setGenerated(null); setError(null);

    const toneDesc = tone==="friendly" ? "親しみやすく丁寧な口調" : tone==="formal" ? "フォーマルで信頼感のある口調" : "シンプルで簡潔な口調";

    const prompt = `メルカリの出品説明文を生成してください。

商品名：${productName}
カテゴリ：${category||"未指定"}
商品の状態：${condition||"未指定"}
商品の特徴・アピールポイント：${features||"なし"}
傷・汚れ・欠損など：${defects||"なし"}
付属品・おまけ：${extras||"なし"}
文体：${toneDesc}

以下のJSON形式のみで回答してください（コードブロック不要）：
{
  "title": "出品タイトル（40文字以内）",
  "description": "出品説明文（改行を含む自然な文章、200〜350文字程度）",
  "hashtags": ["タグ1","タグ2","タグ3","タグ4","タグ5"]
}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST", headers:{ "Content-Type":"application/json" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1200,
          messages:[{ role:"user", content:prompt }]
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const raw = data.content.map(c=>c.text||"").join("").replace(/```json|```/g,"").trim();
      setGenerated(JSON.parse(raw));
    } catch(e) { setError("生成に失敗しました："+e.message); }
    finally { setLoading(false); }
  };

  const copyAll = () => {
    if (!generated) return;
    const text = `【${generated.title}】\n\n${generated.description}\n\n${generated.hashtags.map(h=>"#"+h).join(" ")}`;
    navigator.clipboard.writeText(text).then(()=>{ setCopied(true); setTimeout(()=>setCopied(false),2000); });
  };

  const tones = [
    { id:"friendly", label:"😊 親しみやすい" },
    { id:"formal",   label:"👔 フォーマル" },
    { id:"simple",   label:"⚡ シンプル" },
  ];

  return (
    <div style={{ border:`1.5px solid ${C.purple}`, borderRadius:16, padding:24, background:`rgba(175,82,222,0.05)`, marginBottom:20 }}>
      <div style={s.cardTitle}><span style={{fontSize:16}}>✍️</span> 出品文章ジェネレーター</div>

      <div className="grid2" style={{...s.grid2, marginBottom:0}}>
        {/* Left: inputs */}
        <div>
          <div style={{marginBottom:14}}>
            <label style={s.label}>商品名 <span style={{color:C.red}}>*</span></label>
            <input value={productName} onChange={e=>setProductName(e.target.value)} placeholder="例：Apple AirPods Pro 第2世代" style={s.textInput} />
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
            <div>
              <label style={s.label}>カテゴリ</label>
              <select value={category} onChange={e=>setCategory(e.target.value)} style={s.select}>
                <option value="">選択してください</option>
                {CATEGORIES.map(c=><option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={s.label}>商品の状態</label>
              <select value={condition} onChange={e=>setCondition(e.target.value)} style={s.select}>
                <option value="">選択してください</option>
                {CONDITIONS.map(c=><option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={{marginBottom:14}}>
            <label style={s.label}>特徴・アピールポイント</label>
            <textarea value={features} onChange={e=>setFeatures(e.target.value)} placeholder="例：購入から半年、ほぼ毎日使用。ノイズキャンセリングが強力で音質も抜群です。" rows={3} style={s.textarea} />
          </div>

          <div style={{marginBottom:14}}>
            <label style={s.label}>傷・汚れ・不具合（なければ空欄）</label>
            <textarea value={defects} onChange={e=>setDefects(e.target.value)} placeholder="例：ケース右下に小さな擦り傷あり（写真参照）" rows={2} style={s.textarea} />
          </div>

          <div style={{marginBottom:16}}>
            <label style={s.label}>付属品・おまけ</label>
            <input value={extras} onChange={e=>setExtras(e.target.value)} placeholder="例：純正ケース、充電ケーブル、元箱あり" style={s.textInput} />
          </div>

          {/* Tone selector */}
          <div style={{marginBottom:16}}>
            <label style={s.label}>文体</label>
            <div style={{display:"flex",gap:8}}>
              {tones.map(t=>(
                <button key={t.id} onClick={()=>setTone(t.id)} style={{
                  flex:1, height:38, borderRadius:8, border:`1.5px solid ${tone===t.id?C.purple:C.border}`,
                  background:tone===t.id?"rgba(175,82,222,0.15)":C.surface2,
                  color:tone===t.id?C.purple:C.text2, fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"'Noto Sans JP',sans-serif"
                }}>{t.label}</button>
              ))}
            </div>
          </div>

          <Btn onClick={generate} disabled={loading} color="purple" style={{width:"100%",justifyContent:"center",height:46,fontSize:14}}>
            {loading?<><Spinner/> 生成中...</>:<><span>✨</span>出品文章を生成する</>}
          </Btn>
          {error&&<div style={{marginTop:10,fontSize:12,color:C.red}}>❌ {error}</div>}
        </div>

        {/* Right: result */}
        <div>
          {generated ? (
            <div style={{height:"100%",display:"flex",flexDirection:"column",gap:12}}>
              {/* Title */}
              <div style={{background:C.surface2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:14}}>
                <div style={{fontSize:11,fontWeight:700,color:C.text3,letterSpacing:1,marginBottom:8}}>📝 タイトル（{generated.title.length}文字）</div>
                <div style={{fontSize:15,fontWeight:700,color:C.text,lineHeight:1.5}}>{generated.title}</div>
              </div>

              {/* Description */}
              <div style={{background:C.surface2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:14,flex:1}}>
                <div style={{fontSize:11,fontWeight:700,color:C.text3,letterSpacing:1,marginBottom:8}}>📄 説明文</div>
                <div style={{fontSize:13,color:C.text2,lineHeight:1.8,whiteSpace:"pre-wrap"}}>{generated.description}</div>
              </div>

              {/* Hashtags */}
              <div style={{background:C.surface2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:14}}>
                <div style={{fontSize:11,fontWeight:700,color:C.text3,letterSpacing:1,marginBottom:8}}>🏷️ ハッシュタグ</div>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {generated.hashtags.map((h,i)=>(
                    <span key={i} style={{background:`rgba(175,82,222,0.15)`,border:`1px solid ${C.purple}`,borderRadius:20,padding:"3px 10px",fontSize:12,color:C.purple,fontWeight:700}}>#{h}</span>
                  ))}
                </div>
              </div>

              {/* Copy button */}
              <div style={{display:"flex",gap:8}}>
                <Btn color={copied?"green":"purple"} onClick={copyAll} style={{flex:1,justifyContent:"center",height:42}}>
                  {copied?"✅ コピー完了！":"📋 全文をコピー"}
                </Btn>
                <Btn color="surface" onClick={generate} style={{height:42,fontSize:12}}>🔄 再生成</Btn>
              </div>
            </div>
          ) : (
            <div style={{height:"100%",minHeight:300,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:C.surface2,borderRadius:12,border:`1.5px dashed ${C.border}`,padding:24,gap:12}}>
              <div style={{fontSize:40}}>✍️</div>
              <div style={{fontSize:14,fontWeight:700,color:C.text2}}>生成結果がここに表示されます</div>
              <div style={{fontSize:12,color:C.text3,textAlign:"center",lineHeight:1.7}}>
                左側のフォームに商品情報を入力して<br/>「出品文章を生成する」を押してください。<br/>タイトル・説明文・ハッシュタグを自動作成します。
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ===== MAIN APP =====
export default function App() {
  const [sellPrice, setSellPrice] = useState(3000);
  const [costPrice, setCostPrice] = useState(1000);
  const [shippingFee, setShippingFee] = useState(210);
  const [dimH, setDimH] = useState("");
  const [dimW, setDimW] = useState("");
  const [dimD, setDimD] = useState("");
  const [activePreset, setActivePreset] = useState(0);
  const [tipType, setTipType] = useState("small");
  const [cheatTab, setCheatTab] = useState("rakuraku");
  const [recommend, setRecommend] = useState(null);

  const fee = Math.floor(sellPrice * 0.1);
  const profit = sellPrice - fee - shippingFee - costPrice;
  const margin = sellPrice > 0 ? (profit / sellPrice * 100) : 0;
  const showAlert = profit < 500 || margin < 20;

  const selectPreset = (i, p) => { setActivePreset(i); setShippingFee(p.price); setTipType(p.type); };

  const doRecommend = useCallback((h,w,d) => {
    const hv=parseFloat(h)||0,wv=parseFloat(w)||0,dv=parseFloat(d)||0;
    if(!hv||!wv||!dv){ setRecommend(null); return; }
    const matched=SERVICES.filter(s=>s.check(hv,wv,dv));
    if(matched.length===0){ setRecommend({error:true,total:(hv+wv+dv).toFixed(1)}); return; }
    const best=matched[0];
    setRecommend({ best, others:matched.slice(1,3), total:(hv+wv+dv).toFixed(1), h:hv, w:wv, d:dv });
    setShippingFee(best.price);
    setTipType(best.type);
    const idx=PRESETS.findIndex(p=>p.price===best.price);
    if(idx>=0) setActivePreset(idx);
  },[]);

  const tips = TIPS[tipType]||TIPS.small;
  const profitColor = profit<0?C.red:profit<500?C.orange:C.green;
  const marginColor = margin<0?C.red:margin<20?C.orange:C.green;
  const marginPct = Math.max(0,Math.min(100,margin));

  return (
    <div style={s.page}>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        input:focus,select:focus,textarea:focus{outline:none;border-color:#AF52DE!important;}
        ::-webkit-scrollbar{width:6px;height:6px;}
        ::-webkit-scrollbar-track{background:#1A1A20;}
        ::-webkit-scrollbar-thumb{background:#333340;border-radius:3px;}
        input[type=number]::-webkit-inner-spin-button,input[type=number]::-webkit-outer-spin-button{-webkit-appearance:none;}
        input[type=number]{-moz-appearance:textfield;}
        @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,59,48,0);}50%{box-shadow:0 0 0 6px rgba(255,59,48,0.15);}}
        @keyframes spin{to{transform:rotate(360deg);}}
        @media(max-width:860px){.grid2{grid-template-columns:1fr!important;}}
        select option{background:#22222A;color:#F2F2F7;}
      `}</style>

      {/* Header */}
      <div style={s.header}>
        <div style={s.headerInner}>
          <div style={s.h1}>🛒 メルカリ 出品・配送ヘルパー</div>
          <div style={s.sub}>相場調査 / 出品文章生成 / 利益計算 / 送料早見表 / 薄利アラート / 梱包アドバイス</div>
        </div>
      </div>

      <div style={s.main}>
        {/* Market section */}
        <MarketSection onApplyPrice={p=>setSellPrice(p)} />

        {/* Listing Generator */}
        <ListingGenerator />

        {/* Main grid */}
        <div className="grid2" style={s.grid2}>

          {/* LEFT: Calculator */}
          <div style={s.card}>
            <div style={s.cardTitle}><span style={{fontSize:16}}>🧮</span> 利益計算機</div>

            {[["販売価格（売値）",sellPrice,setSellPrice],["仕入れ値・原価",costPrice,setCostPrice]].map(([lbl,val,set])=>(
              <div key={lbl} style={{marginBottom:16}}>
                <label style={s.label}>{lbl}</label>
                <div style={s.inputRow}><div style={s.prefix}>¥</div><input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={val === 0 ? "" : val}
                  onChange={e => {
                    const raw = e.target.value.replace(/[^0-9]/g, "");
                    set(raw === "" ? 0 : parseInt(raw, 10));
                  }}
                  onBlur={e => { if (e.target.value === "") set(0); }}
                  placeholder="0"
                  style={s.numInput}
                /></div>
              </div>
            ))}

            <div style={{marginBottom:16}}>
              <label style={s.label}>送料（配送方法で自動入力 / 手動上書き可）</label>
              <div style={s.inputRow}><div style={s.prefix}>¥</div><input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={shippingFee === 0 ? "" : shippingFee}
                onChange={e => {
                  const raw = e.target.value.replace(/[^0-9]/g, "");
                  setShippingFee(raw === "" ? 0 : parseInt(raw, 10));
                }}
                onBlur={e => { if (e.target.value === "") setShippingFee(0); }}
                placeholder="0"
                style={s.numInput}
              /></div>
            </div>

            <div style={{...s.cardTitle,marginTop:20}}><span style={{fontSize:16}}>📐</span> 商品サイズ入力（最安配送を自動判定）</div>
            <div style={s.sizeGrid}>
              {[["縦（長辺）",dimH,v=>{setDimH(v);doRecommend(v,dimW,dimD)}],
                ["横（短辺）",dimW,v=>{setDimW(v);doRecommend(dimH,v,dimD)}],
                ["厚み",dimD,v=>{setDimD(v);doRecommend(dimH,dimW,v)}]].map(([lbl,val,set])=>(
                <div key={lbl}>
                  <label style={{...s.label,fontSize:11}}>{lbl}</label>
                  <div style={s.sizeWrap}><input type="number" value={val} placeholder={lbl==="縦（長辺）"?"21":lbl==="横（短辺）"?"15":"4"} onChange={e=>set(e.target.value)} style={s.sizeInput}/><span style={s.sizeUnit}>cm</span></div>
                </div>
              ))}
            </div>

            {recommend ? (
              <div style={{background:recommend.error?"rgba(255,59,48,0.08)":"rgba(52,199,89,0.08)",border:`1.5px solid ${recommend.error?C.red:C.green}`,borderRadius:12,padding:"12px 14px",marginBottom:16}}>
                <div style={{fontSize:11,fontWeight:700,color:C.text3,letterSpacing:1,marginBottom:6}}>📦 おすすめ発送方法</div>
                {recommend.error
                  ? <div style={{fontSize:13,color:C.red}}>3辺合計 <strong>{recommend.total}cm</strong> — 200サイズを超えています。</div>
                  : <div style={{fontSize:13,color:C.text2,lineHeight:1.7}}>
                      3辺合計 <strong style={{color:C.text}}>{recommend.total}cm</strong>（縦{recommend.h}×横{recommend.w}×厚{recommend.d}cm）<br/>
                      <span style={{color:C.green,fontWeight:900,fontSize:15}}>✅ {recommend.best.name}</span>&nbsp;
                      <span style={{color:C.green,fontWeight:900,fontFamily:"'DM Mono',monospace"}}>¥{recommend.best.price.toLocaleString()}</span>（全国一律）
                      {recommend.others.length>0&&<><br/><span style={{fontSize:11,color:C.text3}}>他：{recommend.others.map(o=>`${o.name}（¥${o.price.toLocaleString()}）`).join("、")}</span></>}
                    </div>
                }
              </div>
            ) : (
              <div style={{background:C.surface2,border:`1.5px solid ${C.border}`,borderRadius:12,padding:"12px 14px",marginBottom:16}}>
                <div style={{fontSize:11,fontWeight:700,color:C.text3,letterSpacing:1,marginBottom:4}}>📦 おすすめ発送方法</div>
                <div style={{fontSize:13,color:C.text3}}>縦・横・厚みを入力すると最安の発送方法を自動判定します。</div>
              </div>
            )}

            <div style={{...s.cardTitle,marginTop:4}}><span style={{fontSize:16}}>📦</span> らくらくメルカリ便 クイック選択</div>
            <div style={s.presetGrid}>
              {PRESETS.map((p,i)=>(
                <button key={i} onClick={()=>selectPreset(i,p)} style={{
                  background:i===activePreset?"rgba(255,107,53,0.15)":C.surface2,
                  border:`1.5px solid ${i===activePreset?C.accent:C.border}`,
                  borderRadius:10, padding:"10px 6px", cursor:"pointer", textAlign:"center",
                  color:i===activePreset?C.accent:C.text, transition:"all 0.15s"
                }}>
                  <span style={{fontSize:11,fontWeight:700,display:"block",marginBottom:2}}>{p.label}</span>
                  <span style={{fontSize:14,fontWeight:900,fontFamily:"'DM Mono',monospace"}}>¥{p.price.toLocaleString()}</span>
                  <span style={{fontSize:9,color:C.text3,display:"block",marginTop:1}}>{p.size}</span>
                </button>
              ))}
            </div>
            <NoteBox>📋 料金はメルカリ公式「配送方法早わかり表」（らくらくメルカリ便・税込）に基づきます</NoteBox>
          </div>

          {/* RIGHT: Results */}
          <div style={s.card}>
            <div style={s.cardTitle}><span style={{fontSize:16}}>📊</span> 計算結果</div>
            {showAlert&&(
              <div style={{background:"rgba(255,59,48,0.12)",border:`1.5px solid ${C.red}`,borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:12,animation:"pulse 2s ease-in-out infinite",marginBottom:12}}>
                <span style={{fontSize:28}}>⚠️</span>
                <div>
                  <strong style={{color:C.red,fontSize:14,display:"block",marginBottom:2}}>⚠️ 薄利注意！利益が少なすぎます</strong>
                  <span style={{fontSize:11,color:C.text2}}>
                    {[profit<500&&`利益 ¥${profit.toLocaleString()} が500円未満`,margin<20&&`利益率 ${margin.toFixed(1)}% が20%未満`].filter(Boolean).join(" / ")}。値下げ交渉には注意しましょう。
                  </span>
                </div>
              </div>
            )}
            <div style={{marginTop:12}}>
              <div style={{background:C.surface2,borderRadius:12,padding:"16px 20px",marginBottom:12,border:`1.5px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div><div style={{fontSize:12,fontWeight:700,color:C.text2}}>販売利益（手取り）</div><div style={{fontSize:11,color:C.text3,marginTop:2}}>販売価格 − 手数料 − 送料 − 仕入れ値</div></div>
                <div style={{fontSize:28,fontWeight:900,fontFamily:"'DM Mono',monospace",color:profitColor}}>¥{profit.toLocaleString()}</div>
              </div>
              <div style={{background:C.surface2,borderRadius:12,padding:"16px 20px",marginBottom:12,border:`1.5px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{flex:1,marginRight:16}}>
                  <div style={{fontSize:12,fontWeight:700,color:C.text2}}>利益率</div>
                  <div style={{fontSize:11,color:C.text3,marginTop:2}}>{margin>=20?"良好な利益率です":"目標：20%以上"}</div>
                  <div style={{marginTop:6,height:6,background:C.surface3,borderRadius:3,overflow:"hidden"}}>
                    <div style={{height:"100%",width:`${marginPct}%`,background:marginColor,borderRadius:3,transition:"width 0.4s ease,background 0.4s ease"}}/>
                  </div>
                </div>
                <div style={{fontSize:28,fontWeight:900,fontFamily:"'DM Mono',monospace",color:marginColor}}>{margin.toFixed(1)}%</div>
              </div>
            </div>
            <div style={s.feeBreak}>
              {[["販売価格",`¥${sellPrice.toLocaleString()}`,false],["販売手数料（10%）",`−¥${fee.toLocaleString()}`,true],["送料",`−¥${shippingFee.toLocaleString()}`,true],["仕入れ値",`−¥${costPrice.toLocaleString()}`,true],["手取り利益",`¥${profit.toLocaleString()}`,false,true]].map(([k,v,minus,bold])=>(
                <div key={k} style={{...s.feeRow,borderBottom:k==="手取り利益"?"none":`1px solid ${C.border}`,fontWeight:bold?900:400}}>
                  <span>{k}</span><span style={{fontFamily:"'DM Mono',monospace",fontWeight:700,color:minus?C.red:C.text}}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Discount Simulator */}
        <DiscountSimulator
          sellPrice={sellPrice}
          costPrice={costPrice}
          shippingFee={shippingFee}
          fee={fee}
        />

        {/* Bottom grid */}
        <div className="grid2" style={{...s.grid2,marginTop:20}}>
          <div style={s.card}>
            <div style={s.cardTitle}><span style={{fontSize:16}}>📋</span> 送料早見表</div>
            <div style={s.tabs}>
              {[["rakuraku","らくらくメルカリ便"],["yupack","ゆうパック"],["yamato","ヤマト宅急便"]].map(([id,lbl])=>(
                <button key={id} onClick={()=>setCheatTab(id)} style={{background:cheatTab===id?"rgba(255,107,53,0.15)":C.surface2,border:`1.5px solid ${cheatTab===id?C.accent:C.border}`,borderRadius:8,padding:"6px 14px",fontSize:12,fontWeight:700,color:cheatTab===id?C.accent:C.text2,cursor:"pointer"}}>{lbl}</button>
              ))}
            </div>
            {cheatTab==="rakuraku"&&(
              <div style={{overflowX:"auto"}}>
                <table style={s.table}>
                  <thead><tr><th style={s.th}>サービス</th><th style={s.th}>サイズ制限</th><th style={s.th}>重量</th><th style={s.th}>料金(税込)</th></tr></thead>
                  <tbody>{RAKURAKU_TABLE.map((r,i)=>(
                    <tr key={i}><td style={s.td}><strong>{r.name}</strong></td><td style={{...s.td,fontSize:11}}>{r.limit}</td><td style={s.td}>{r.weight}</td><td style={{...s.td,fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.accent}}>¥{r.price.toLocaleString()}</td></tr>
                  ))}</tbody>
                </table>
                <NoteBox>※1 160cm超はヤマト営業所または集荷のみ対応 ／ 1辺の長さ170cm以内 ／ 出典：メルカリ公式（税込・全国一律）</NoteBox>
              </div>
            )}
            {cheatTab==="yupack"&&(
              <div style={{overflowX:"auto"}}>
                <table style={s.table}>
                  <thead><tr><th style={s.th}>サイズ</th><th style={s.th}>三辺合計</th><th style={s.th}>重量上限</th><th style={s.th}>料金</th></tr></thead>
                  <tbody>{[["60","60cm以内","25kg","¥750"],["80","80cm以内","25kg","¥870"],["100","100cm以内","25kg","¥1,070"],["120","120cm以内","25kg","¥1,200"],["140","140cm以内","25kg","¥1,450"],["160","160cm以内","25kg","¥1,700"],["170","170cm以内","25kg","¥1,900"]].map(([sz,lim,wt,pr])=>(
                    <tr key={sz}><td style={s.td}>{sz}サイズ</td><td style={s.td}>{lim}</td><td style={s.td}>{wt}</td><td style={{...s.td,fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.accent}}>{pr}</td></tr>
                  ))}</tbody>
                </table>
                <NoteBox>📋 出典：ゆうゆうメルカリ便公式料金表（税込・全国一律）／ 重量上限は全サイズ25kgまで</NoteBox>
              </div>
            )}
            {cheatTab==="yamato"&&(
              <div style={{overflowX:"auto"}}>
                <table style={s.table}>
                  <thead><tr><th style={s.th}>サイズ</th><th style={s.th}>三辺合計</th><th style={s.th}>重量上限</th><th style={s.th}>料金（概算）</th></tr></thead>
                  <tbody>{[["60","60cm以内","2kg","¥935〜"],["80","80cm以内","5kg","¥1,130〜"],["100","100cm以内","10kg","¥1,490〜"],["120","120cm以内","15kg","¥1,760〜"],["140","140cm以内","20kg","¥2,145〜"],["160","160cm以内","25kg","¥2,640〜"],["180","180cm以内","30kg","¥3,080〜"],["200","200cm以内","30kg","¥3,740〜"]].map(([sz,lim,wt,pr])=>(
                    <tr key={sz}><td style={s.td}>{sz}サイズ</td><td style={s.td}>{lim}</td><td style={s.td}>{wt}</td><td style={{...s.td,fontFamily:"'DM Mono',monospace",fontWeight:700,color:C.accent}}>{pr}</td></tr>
                  ))}</tbody>
                </table>
                <NoteBox>※ 料金は持込割引等で変動します。最新料金はヤマトHPでご確認ください。</NoteBox>
              </div>
            )}
          </div>

          <div style={s.card}>
            <div style={s.cardTitle}><span style={{fontSize:16}}>💡</span> 梱包のコツ</div>
            <div style={s.tipsPanel}>
              <div style={{fontSize:13,fontWeight:700,color:C.accent,marginBottom:10}}>{tips.title}</div>
              {tips.items.map((t,i)=>(
                <div key={i} style={{...s.tipItem,borderBottom:i===tips.items.length-1?"none":`1px solid ${C.border}`}}>
                  <span style={{fontSize:15,flexShrink:0,marginTop:1}}>{t.icon}</span><span>{t.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}