(() => {
  const topics = window.EplanTopics;
  const questions = [
    ['画电气原理图先学哪个模块？','Electric P8','Pro Panel','Electric P8 用于原理图设计，Pro Panel 侧重三维布局。'],
    ['哪项会影响新页面的数据处理方式？','页码中的数字','页类型','页类型决定页面用途，例如多线原理图和总览页。'],
    ['想按设备标识找到图中对象，应打开哪个导航器？','设备导航器','页导航器','设备导航器按设备组织功能，页导航器侧重页面结构。'],
    ['选择符号后，还要重点核对什么？','线条颜色','功能定义','相似的图形可能表示不同的电气功能。'],
    ['同一接触器的线圈和辅助触点应如何关联？','使用一致的完整设备标识','使用相同的页面背景','设备标识关联分布在不同位置的功能。'],
    ['要为连接设置截面积，先查哪个对象？','页属性','连接定义点','连接定义点用于记录导线截面积、颜色等连接属性。'],
    ['跨页连接如何建立关联？','使用相互对应的中断点标识','让两页线条画在相同高度','对应的中断点使连接可跨页追踪。'],
    ['完成电机启停图后，如何检查元件清单？','统计页面总数','比对部件清单与设备标识','按设备核对部件分配和数量，可以发现漏配。'],
    ['复用一整张标准图纸，应优先选择哪种宏？','页面宏','窗口宏','窗口宏适合局部图形，页面宏用于整页复用。'],
    ['一组部件能提供哪些电气功能，主要看什么？','图框名称','功能模板','功能模板描述部件提供的功能和连接点。'],
    ['集中调整端子顺序适合用哪个工具？','端子排导航器','页排序','端子排导航器按端子排组织端子及其层级。'],
    ['如何检查电缆芯线有没有分配？','查看项目封面','查看电缆及芯线分配','电缆对象关联各芯线，图形颜色无法证明已分配。'],
    ['记录一个输入通道的地址时应核对什么？','PLC 连接点','图框坐标','通道地址对应 PLC 连接点。'],
    ['需要汇总采购数量，应生成哪一类报表？','电缆图表','部件汇总表','部件汇总表按部件统计用量。'],
    ['想先看宏的图形再选择插入版本，使用什么？','宏预览','消息管理','预览能帮助判断当前变体是否符合要求。'],
    ['修正检查消息后如何确认结果？','隐藏这行消息','重新运行相同检查','复查才能确认原有问题是否解决。'],
    ['在机柜中放置元件前，需要核对哪组数据？','安装尺寸与安装面','页码与页名','三维布局依赖部件几何数据和安装面。'],
    ['专门规划设备间三维电缆路径的模块是？','Electric P8 图框编辑器','Cable proD','Cable proD 面向机械环境中的电缆布线规划。'],
    ['导入厂商部件数据后先检查什么？','订货号、功能模板与几何数据','下载时间','厂商数据要与项目实际使用的部件和功能匹配。'],
    ['测试自动化脚本应先使用什么？','唯一的交付工程','可恢复的项目副本','先在副本上核对变更范围和输出。'],
    ['向 ERP 交换物料数据前先确定什么？','字段映射和物料标识','页面缩放比例','统一物料键和字段语义有助于匹配记录。'],
    ['如何支持重复项目的规则化配置？','复制屏幕截图','将模块与配置规则关联','EEC 用标准化模块和规则组织项目变体。'],
    ['把二维码用于交付图纸时应该验证什么？','导出后是否可识别并指向正确版本','是否使用了更多颜色','最终介质上的识别效果和目标内容都需要检查。'],
    ['提交变更后的整套图纸前应做什么？','只替换封面日期','更新报表并核对版本与目录','项目交付要保证图纸和配套报表一致。']
  ];
  const key='eplan.2025.study.v1';
  const $=id=>document.getElementById(id);
  const node=(tag,text,cls)=>{
    const e=document.createElement(tag);
    e.textContent=text||'';
    if(cls)e.className=cls;
    return e;
  };
  let records={};
  function warn(){
    if($('ep-save-warning'))return;
    const b=node('p','本机存储不可用，当前进度无法保存。','warn-box');
    b.id='ep-save-warning';
    document.querySelector('main').prepend(b);
  }
  try {
    const data=JSON.parse(localStorage.getItem(key)||'{}');
    if (data && typeof data==='object' && !Array.isArray(data)) records=data;
  } catch { warn(); }
  function save(){
    try{ localStorage.setItem(key,JSON.stringify(records)); }catch{ warn(); }
    totals();
  }
  function totals(){
    const done=topics.filter(t=>records[t.slug]?.done).length;
    if ($('finished')) {
      $('finished').value=done;
      $('total').textContent=done+' / '+topics.length+' 个主题已完成';
    }
    const next=topics.find(t=>!records[t.slug]?.done);
    if ($('continue') && (done || $('list'))) {
      $('continue').href=next?.href||'study.html';
      $('continue').textContent=next ? (done?'继续学习':'开始学习')+' · '+next.stage+' '+next.slug.split('-')[1]+' →' : '回顾全部主题 →';
    }
  }
  function button(name,click) {
    const b=node('button',name);
    b.type='button';
    b.onclick=click;
    return b;
  }
  function tools(t,host) {
    const state=records[t.slug] ||= {};
    const controls=node('div','','ep-actions');
    function toggle(field,off,on){
      const b=button('',()=>{
        state[field]=!state[field];
        save(); update();
        if ($('filter')?.value) render();
      });
      function update(){
        b.setAttribute('aria-pressed',String(!!state[field]));
        b.textContent=state[field]?on:off;
      }
      update();
      controls.append(b);
    }
    toggle('star','☆ 收藏','★ 已收藏');
    toggle('done','标记完成','✓ 已完成');
    const quiz=node('details','','ep-quiz');
    quiz.append(node('summary',state.review?'再练一次':'课后自测'));
    const idx=topics.indexOf(t);
    const [question,yes,no,why]=questions[idx];
    const reply=node('p');
    reply.role='status';
    quiz.append(node('p',question));
    const answers=idx%2?[no,yes]:[yes,no];
    for(const answer of answers){
      const option=button(answer,()=>{
        state.review=answer!==yes;
        reply.textContent=(state.review?'再想想。':'答对了。')+why;
        reply.className=state.review?'ep-miss':'ep-right';
        quiz.querySelector('summary').textContent=state.review?'待复习':'已答对';
        save();
        if ($('filter')?.value==='review' && !state.review) {
          reply.append(button('返回待复习列表',render));
        }
      });
      quiz.append(option);
    }
    quiz.append(reply);
    host.append(controls,quiz);
  }
  function render(){
    const q=$('search').value.trim().toLowerCase();
    const filter=$('filter').value;
    const matches=topics.filter(t=>{
      const s=records[t.slug]||{};
      return (!$('stage').value || $('stage').value===t.stage)
        && (!filter || (filter==='todo'?!s.done:s[filter]))
        && (t.title+' '+t.summary).toLowerCase().includes(q);
    });
    $('list').replaceChildren();
    $('count').textContent= matches.length?'找到 '+matches.length+' 个主题':'没有匹配的主题，试试清除筛选。';
    for(const t of matches){
      const card=node('article','','card');
      const h=node('h2');
      const a=node('a',t.title+' ↗');
      a.href=t.href;h.append(a);
      card.append(node('span',t.stage+'篇 / 0'+t.slug.split('-')[1],'eyebrow'),h,node('p',t.summary));
      tools(t,card);
      $('list').append(card);
    }
  }
  totals();
  if ($('list')) {
    for (const id of ['search','stage','filter']) $(id).oninput=render;
    $('clear').onclick=()=>{ for(const id of ['search','stage','filter']) $(id).value=''; render(); };
    render();
  } else {
    const slug=location.pathname.split('/').pop().replace(/\.html$/,'');
    topics.filter(t=>t.slug.startsWith(slug+'-')).forEach(t=>{
      const host=$(t.href.split('#')[1]);
      if (host) tools(t,host);
    });
  }
  window.addEventListener('pageshow',e=>{ if(e.persisted) location.reload(); });
})();
