function stripComments(source){
  return source.replace(/\/\*[\s\S]*?\*\//g,comment=>comment.replace(/[^\n]/g,' '));
}

function lineAt(source,index){
  return source.slice(0,index).split(/\r?\n/).length;
}

export function ruleBlocks(source){
  const clean=stripComments(source);
  const blocks=[];
  const stack=[];
  let tokenStart=0;

  for(let index=0;index<clean.length;index+=1){
    const character=clean[index];
    if(character==='{'){
      const header=clean.slice(tokenStart,index).trim();
      const context=stack.filter(item=>item.type==='at').map(item=>item.header).join(' > ');
      stack.push({
        header,
        bodyStart:index+1,
        type:header.startsWith('@')?'at':'rule',
        context,
        line:lineAt(clean,tokenStart)
      });
      tokenStart=index+1;
      continue;
    }
    if(character==='}'){
      const node=stack.pop();
      if(node&&node.type==='rule'&&!/@(?:-\w+-)?keyframes/i.test(node.context)){
        const selector=node.header.replace(/\s+/g,' ');
        if(selector&&!/^(?:from|to|\d+(?:\.\d+)?%)$/.test(selector)){
          const declarations={};
          for(const part of clean.slice(node.bodyStart,index).split(';')){
            const colon=part.indexOf(':');
            if(colon<0)continue;
            const property=part.slice(0,colon).trim();
            const value=part.slice(colon+1).trim().replace(/\s+/g,' ');
            if(property&&!property.includes('{')){
              declarations[property]={
                value,
                important:/!important\s*$/i.test(value)
              };
            }
          }
          blocks.push({selector,context:node.context,line:node.line,declarations});
        }
      }
      tokenStart=index+1;
      continue;
    }
    if(character===';'&&stack.length===0)tokenStart=index+1;
  }
  return blocks;
}
