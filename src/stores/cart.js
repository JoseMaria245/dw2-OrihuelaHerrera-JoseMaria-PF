import {computed,ref,watch} from 'vue'
function restore(){try{return JSON.parse(localStorage.getItem('casa-nativa-cart')||'[]')}catch{return []}}
const items=ref(restore())
watch(items,value=>localStorage.setItem('casa-nativa-cart',JSON.stringify(value)),{deep:true})
const count=computed(()=>items.value.reduce((sum,item)=>sum+item.quantity,0))
const subtotal=computed(()=>items.value.reduce((sum,item)=>sum+item.price*item.quantity,0))
const shipping=computed(()=>subtotal.value===0||subtotal.value>=600?0:35)
const total=computed(()=>subtotal.value+shipping.value)
export function useCart(){function add(product){const old=items.value.find(item=>item.id===product.id);if(old)old.quantity++;else items.value.push({...product,quantity:1})}function changeQuantity(id,amount){const item=items.value.find(entry=>entry.id===id);if(!item)return;item.quantity+=amount;if(item.quantity<=0)remove(id)}function remove(id){items.value=items.value.filter(item=>item.id!==id)}function clear(){items.value=[]}return{items,count,subtotal,shipping,total,add,changeQuantity,remove,clear}}
