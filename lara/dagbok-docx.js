/*
 * Matte OS diary Word export. Generates an editable, macro-free OOXML package
 * entirely on the device. All pupil text is character data, not markup.
 * build({title, date?, paragraphs}) -> Uint8Array
 */
(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.MODiaryDocx=factory();
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const mimeType='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const word='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pkgRel='http://schemas.openxmlformats.org/package/2006/relationships';
  const xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const symbols=Object.freeze({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'});
  // XML 1.0 does not allow unpaired UTF-16 surrogates, NUL or some controls.
  // Leave legal Swedish characters, combining marks, emoji and whitespace alone.
  function escapeText(text){
    return text.replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu,'\ufffd')
      .replace(/[&<>"']/g,char=>symbols[char]);
  }
  const styles=[
    '<w:docDefaults>',
    '<w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>',
    '<w:color w:val="000000"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="sv-SE"/></w:rPr></w:rPrDefault>',
    '<w:pPrDefault><w:pPr><w:spacing w:before="0" w:after="120" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault>',
    '</w:docDefaults>',
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/>',
    '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>',
    '<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="sv-SE"/></w:rPr></w:style>',
    '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/>',
    '<w:pPr><w:keepNext/><w:spacing w:before="0" w:after="160" w:line="264" w:lineRule="auto"/></w:pPr>',
    '<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>',
    '<w:b/><w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="sv-SE"/></w:rPr></w:style>'
  ].join('');
  const runFont='<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>';
  function para(text,title){
    const inner=text.replace(/\r\n?/g,'\n').split(/([\n\t])/).map(chunk=>{
      if(chunk==='\n')return '<w:br/>';
      if(chunk==='\t')return '<w:tab/>';
      return '<w:t xml:space="preserve">'+escapeText(chunk)+'</w:t>';
    }).join('');
    return '<w:p><w:pPr><w:pStyle w:val="'+(title?'Title':'Normal')+'"/></w:pPr>'
      +'<w:r><w:rPr>'+runFont+(title?'<w:b/>':'')
      +'<w:sz w:val="24"/><w:szCs w:val="24"/><w:lang w:val="sv-SE"/></w:rPr>'+inner+'</w:r></w:p>';
  }
  const crcTable=Uint32Array.from({length:256},(_,i)=>{
    let x=i;
    for(let n=0;n<8;n++)x=(x&1)?(x>>>1)^0xedb88320:x>>>1;
    return x>>>0;
  });
  function crc32(bytes){
    let x=0xffffffff;
    for(let i=0;i<bytes.length;i++)x=(x>>>8)^crcTable[(x^bytes[i])&255];
    return (x^0xffffffff)>>>0;
  }
  // ZIP stored method. No dependency, data descriptor, timestamps from the
  // device, file-system paths or external relationships are introduced.
  function zip(parts){
    const encode=new TextEncoder();
    const files=parts.map(([name,content])=>{
      const path=encode.encode(name),data=encode.encode(content);
      return {path,data,crc:crc32(data),offset:0};
    });
    const firstCentral=files.reduce((length,f)=>length+30+f.path.length+f.data.length,0);
    const centralLength=files.reduce((length,f)=>length+46+f.path.length,0);
    const out=new Uint8Array(firstCentral+centralLength+22);
    const view=new DataView(out.buffer);
    let at=0;
    const u16=v=>{view.setUint16(at,v,true);at+=2;};
    const u32=v=>{view.setUint32(at,v,true);at+=4;};
    const put=a=>{out.set(a,at);at+=a.length;};
    for(const f of files){
      f.offset=at;
      u32(0x04034b50);u16(20);u16(0x0800);u16(0);u16(0);u16(33);
      u32(f.crc);u32(f.data.length);u32(f.data.length);u16(f.path.length);u16(0);
      put(f.path);put(f.data);
    }
    for(const f of files){
      u32(0x02014b50);u16(20);u16(20);u16(0x0800);u16(0);u16(0);u16(33);
      u32(f.crc);u32(f.data.length);u32(f.data.length);u16(f.path.length);u16(0);
      u16(0);u16(0);u16(0);u32(0);u32(f.offset);put(f.path);
    }
    u32(0x06054b50);u16(0);u16(0);u16(files.length);u16(files.length);
    u32(centralLength);u32(firstCentral);u16(0);
    return out;
  }
  function build(input){
    if(!input||!Array.isArray(input.paragraphs)||input.paragraphs.some(p=>typeof p!=='string'))
      throw new TypeError('Exporten behöver textstycken.');
    const title=typeof input.title==='string'&&input.title.trim()?input.title:'Dagboksinlägg';
    const date=typeof input.date==='string'?input.date:'';
    const body=para(title,true)+(date.trim()?para(date,false):'')+input.paragraphs.map(p=>para(p,false)).join('');
    return zip([
      ['[Content_Types].xml',xml+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
        '<Default Extension="xml" ContentType="application/xml"/>'+
        '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+
        '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
      ['_rels/.rels',xml+'<Relationships xmlns="'+pkgRel+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml',xml+'<w:document xmlns:w="'+word+'"><w:body>'+body+
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838" w:orient="portrait"/>'+
        '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr></w:body></w:document>'],
      ['word/_rels/document.xml.rels',xml+'<Relationships xmlns="'+pkgRel+'"><Relationship Id="rId1" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>'],
      ['word/styles.xml',xml+'<w:styles xmlns:w="'+word+'">'+styles+'</w:styles>']
    ]);
  }
  return Object.freeze({build,mimeType});
});
