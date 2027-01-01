// Small OOXML producer. All user-supplied values use inline strings, never formulas.
function xml(x){return String(x).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
function archive(files){
 const encoder=new TextEncoder(), local=[],directory=[];
 const short=n=>[n&255,n>>>8&255],long=n=>[...short(n),...short(n>>>16)];
 let start=0,size=0;
 for(const [name,body] of Object.entries(files)){
 const filename=encoder.encode(name),bytes=encoder.encode(body);let crc=-1;
 for(const byte of bytes){crc^=byte;for(let j=0;j<8;j++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
 const common=[20,0,0,0,0,0,0,0,33,0,...long(~crc),...long(bytes.length),...long(bytes.length),...short(filename.length),0,0];
 const h=new Uint8Array([80,75,3,4,...common,...filename]);
 const c=new Uint8Array([80,75,1,2,20,0,...common,...Array(10).fill(0),...long(start),...filename]);
 local.push(h,bytes);directory.push(c);size+=c.length;start+=h.length+bytes.length;
 }
 const count=short(directory.length);
 return new Blob([...local,...directory,new Uint8Array([80,75,5,6,0,0,0,0,...count,...count,...long(size),...long(start),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
export function workbook(trip,name,topic){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const textCell=(ref,v,style=0)=>'<c r="'+ref+'" s="'+style+'" t="inlineStr"><is><t>'+xml(v)+'</t></is></c>';
 const formula=(ref,s,style=4)=>'<c r="'+ref+'" s="'+style+'"><f>'+xml(s)+'</f><v>0</v></c>';
 const row=(n,c,h=21)=>'<row r="'+n+'" ht="'+h+'" customHeight="1">'+c+'</row>';
 let rows=row(1,textCell('A1',name+'   /   '+topic,1),34)+row(2,textCell('A2','Fill in the blue columns. All amounts in INR. '+(trip?'Include waiting time in total hours.':'Enter sale value per unit and total cost per order.'),2),28);
 rows+=row(3,textCell('A3','Gross',1)+formula('B3','SUM(F6:F105)',5)+textCell('C3','Costs',1)+formula('D3','SUM(E6:E105)',5)+textCell('E3','Net',1)+formula('F3','SUM(G6:G105)',5)+textCell('G3',trip?'Net per hour':'Net margin',1)+formula('H3',trip?'IFERROR(F3/SUM(C6:C105),0)':'IFERROR(F3/B3,0)',trip?5:6),28);
 const labels=['Date',trip?'Route':'Order / item',trip?'Total hours':'Quantity',trip?'Trip payout':'Unit price','Total costs','Gross','Net',trip?'Net per hour':'Net margin'];
 rows+=row(5,labels.map((x,i)=>textCell('ABCDEFGH'[i]+5,x,1)).join(''),26);
 for(let i=6;i<=105;i++){
 rows+=row(i,'ABCDE'.split('').map(c=>'<c r="'+c+i+'" s="3"/>').join('')+formula('F'+i,trip?'D'+i:'C'+i+'*D'+i)+formula('G'+i,'F'+i+'-E'+i)+formula('H'+i,'IFERROR(G'+i+'/'+(trip?'C':'F')+i+',0)',trip?4:7))
 }
 const style='<styleSheet xmlns="'+ns+'"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="12"/><name val="Calibri"/></font><font><color rgb="FF224BA2"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="5"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+['172A50','EDF5FF','DCF6EB'].map(v=>'<fill><patternFill patternType="solid"><fgColor rgb="FF'+v+'"/><bgColor indexed="64"/></patternFill></fill>').join('')+'</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8">'+[[0,0,0],[1,2,0],[2,0,0],[2,3,0],[0,0,4],[0,4,4],[0,4,10],[0,0,10]].map(([font,fill,fmt])=>'<xf xfId="0" fontId="'+font+'" fillId="'+fill+'" numFmtId="'+fmt+'" borderId="0" applyFont="1" applyFill="1" applyNumberFormat="1" applyAlignment="1"><alignment vertical="center"/></xf>').join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 return archive({
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[['workbook','sheet.main'],['styles','styles'],['worksheets/sheet1','worksheet']].map(([path,t])=>'<Override PartName="/xl/'+path+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.'+t+'+xml"/>').join('')+'</Types>',
 '_rels/.rels':'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
 'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Ledger" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="0" fullCalcOnLoad="1"/></workbook>',
 'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+rel+'/styles" Target="styles.xml"/></Relationships>',
 'xl/styles.xml':style,
 'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="5" topLeftCell="A6" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="8" width="19" customWidth="1"/></cols><sheetData>'+rows+'</sheetData><autoFilter ref="A5:H105"/><mergeCells count="2"><mergeCell ref="A1:H1"/><mergeCell ref="A2:H2"/></mergeCells></worksheet>'
 })
}
