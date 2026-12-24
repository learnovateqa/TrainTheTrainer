// Makes a real Word file (.docx) in the browser, with no library. A .docx is a zip of XML files.
const makeDocx=(()=>{
  const T=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
  const crc=b=>{let c=~0;for(const x of b)c=T[(c^x)&255]^(c>>>8);return ~c>>>0};
  function zip(files){
    const enc=new TextEncoder(),out=[],dir=[];let off=0;
    for(const [name,text] of files){
      const n=enc.encode(name),d=enc.encode(text),h=new DataView(new ArrayBuffer(30)),e=new DataView(new ArrayBuffer(46)),c=crc(d);
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,33,true);h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,n.length,true);
      e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(14,33,true);e.setUint32(16,c,true);e.setUint32(20,d.length,true);e.setUint32(24,d.length,true);e.setUint16(28,n.length,true);e.setUint32(42,off,true);
      out.push(h,n,d);dir.push(e,n);off+=30+n.length+d.length;
    }
    const size=dir.reduce((a,x)=>a+x.byteLength,0),z=new DataView(new ArrayBuffer(22));
    z.setUint32(0,0x06054b50,true);z.setUint16(8,files.length,true);z.setUint16(10,files.length,true);z.setUint32(12,size,true);z.setUint32(16,off,true);
    return new Blob([...out,...dir,z],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
  const x=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const p=(t,o={})=>`<w:p><w:pPr><w:spacing w:before="${o.before||0}" w:after="${o.after??120}"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>${o.bold?'<w:b/>':''}<w:color w:val="1D1B2E"/><w:sz w:val="${o.size||22}"/></w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`;
  const line='w:val="single" w:sz="6" w:space="0" w:color="8A8799"';
  function table(rows){
    const n=Math.max(...rows.map(r=>r.length)),W=9600,first=n===2?3600:n>3&&!rows[0][0]?3600:Math.round(W/n),rest=Math.round((W-first)/(n-1||1)),form=n===2&&rows[0][1]==='';
    return `<w:tbl><w:tblPr><w:tblW w:w="${W}" w:type="dxa"/><w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(b=>`<w:${b} ${line}/>`).join('')}</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${Array.from({length:n},(_,i)=>`<w:gridCol w:w="${i?rest:first}"/>`).join('')}</w:tblGrid>${rows.map((r,i)=>`<w:tr><w:trPr><w:trHeight w:val="${!form&&!i?420:560}"/></w:trPr>${Array.from({length:n},(_,k)=>{const head=form?!k:!i;return `<w:tc><w:tcPr><w:tcW w:w="${k?rest:first}" w:type="dxa"/>${head?'<w:shd w:val="clear" w:color="auto" w:fill="FFE993"/>':''}</w:tcPr>${p(r[k]??'',{bold:head,after:60,before:60})}</w:tc>`}).join('')}</w:tr>`).join('')}</w:tbl>${p('',{after:60})}`;
  }
  return (title,blocks)=>zip([
    ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${p(title,{bold:1,size:40,after:240})}${blocks.map(([k,v])=>k==='h'?p(v,{bold:1,size:28,before:200}):k==='p'?p(v):k==='c'?v.map(i=>p('☐  '+i,{after:100})).join(''):table(v)).join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1100" w:right="1100" w:bottom="1100" w:left="1100" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`]]);
})();
