import axios from 'axios'
// JSON Server 0.17: paginación real y filtros aplicados antes del límite.
export async function getProductsPage({page=1,limit=8,query='',category='Todo'}={}) {
  try {
    const params={_page:page,_limit:limit,_sort:'id',_order:'asc'}
    if(query.trim()) params.q=query.trim()
    if(category!=='Todo') params.category=category
    const {data,headers}=await client.get('/products',{params})
    const total=headers['x-total-count']
    return {products:data,hasMore:total!==undefined?page*limit<Number(total):data.length===limit}
  } catch { throw new Error('No se pudo cargar la colección. Comprueba la conexión con la API y vuelve a intentarlo.') }
}
const client=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:3001',timeout:8000})
export async function getProducts(){try{const {data}=await client.get('/products');return data}catch(error){throw new Error(error.response?'No fue posible cargar el catálogo.':'No se pudo conectar con la API. Inicia JSON Server e inténtalo de nuevo.')}}
export async function getProduct(id){try{const {data}=await client.get(`/products/${id}`);return data}catch(error){throw new Error(error.response?.status===404?'No encontramos ese producto.':'No se pudo cargar el producto. Verifica que la API esté disponible.')}}
