import{r as o,j as n}from"./vendor-BCegN0Sq.js";import{t as l}from"./AuthenticatedLayout-CSiH8NYI.js";const x=()=>l(),y=()=>{const t=new Date;return t.setDate(t.getDate()-1),l(t)},h=[{key:"today",label:"Hoje",getDate:x},{key:"yesterday",label:"Ontem",getDate:y},{key:"custom",label:"Outro dia",getDate:()=>""}];function w({value:t,onChange:a,name:i="paid_date",className:f="",compact:u=!1}){const s=o.useMemo(x,[]),r=o.useMemo(y,[]),d=o.useMemo(()=>t===s?"today":t===r?"yesterday":t&&t!==s&&t!==r?"custom":null,[t,s,r]),[c,m]=o.useState(d==="custom"),p=o.useCallback(e=>{e.key==="custom"?(m(!0),(!t||t===s||t===r)&&a?.("")):(m(!1),a?.(e.getDate()))},[a,t,s,r]),g=o.useCallback(e=>{a?.(e.target.value)},[a]),b=u?"px-2.5 py-1 text-xs":"px-3 py-1.5 text-xs sm:text-sm";return n.jsxs("div",{className:`space-y-2 ${f}`,children:[n.jsx("label",{className:`block font-medium text-content-secondary ${u?"text-xs":"text-sm"}`,children:"Quando pagou?"}),n.jsx("div",{className:"flex flex-wrap gap-2",children:h.map(e=>{const k=e.key==="custom"?c&&d==="custom":d===e.key;return n.jsx("button",{type:"button",onClick:()=>p(e),className:`
                ${b}
                rounded-lg font-medium transition-all duration-150
 focus:outline-none focus:ring-2 themed-ring focus:ring-offset-1
                ${k||e.key==="custom"&&c?"themed-selected shadow-sm":"bg-surface-sunken text-content-secondary hover:bg-surface-sunken"}
              `,children:e.label},e.key)})}),c&&n.jsx("input",{type:"date",name:i,value:t||"",onChange:g,max:s,className:`
            w-full rounded-lg border border-line bg-surface-raised shadow-sm
 text-content-primary
 focus:border-transparent focus:outline-none focus:ring-2 themed-ring
            ${u?"px-2.5 py-1.5 text-xs":"px-3 py-2 text-sm"}
          `,autoComplete:"off"}),!c&&t&&n.jsx("input",{type:"hidden",name:i,value:t})]})}export{w as P};
