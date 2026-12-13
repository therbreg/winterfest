export async function hasModernProject({get,ref,db,dbPath}){
 const meta=(await get(ref(db,dbPath('assetMeta')))).val()||{};
 return typeof meta.winterUpdateVersion==='string'||typeof meta.projectReviewVersion==='string';
}
