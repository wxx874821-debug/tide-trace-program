const { ISLAND_ARTWORK_MANIFEST }=require('../constants/island-artworks')
function selection(item,reason=null){return {artworkId:item.id,assetPath:item.available?item.path:'',available:Boolean(item.available),stage:item.stage,trait:item.trait,version:item.version,artworkVersion:item.version,aspectRatio:item.aspectRatio,visualStyle:item.visualStyle,fallbackReason:reason}}
function resolveHistoricalArtwork(snapshot,manifest=ISLAND_ARTWORK_MANIFEST){
 if(!snapshot||!snapshot.artworkId)return {artworkId:null,assetPath:'',available:false,version:null,artworkVersion:null,fallbackReason:'historical-artwork-missing'}
 const exact=manifest.find(item=>item.id===snapshot.artworkId&&item.version===(snapshot.artworkVersion||snapshot.version||1))
 if(exact&&exact.available)return selection(exact)
 const compatibleId=manifest.find(item=>item.id===snapshot.artworkId&&item.available)
 if(compatibleId)return selection(compatibleId,'historical-version-fallback')
 const stage=Number((/^stage(\d)/.exec(snapshot.artworkId)||[])[1])
 const compatible=manifest.find(item=>item.stage===stage&&item.trait==='balanced'&&item.available)||manifest.find(item=>item.stage===stage&&item.trait==='default'&&item.available)
 return compatible?selection(compatible,'historical-compatible-fallback'):{artworkId:snapshot.artworkId,assetPath:'',available:false,version:snapshot.artworkVersion||null,artworkVersion:snapshot.artworkVersion||null,fallbackReason:'historical-asset-unavailable'}
}
function resolveArtworkThumbnail(snapshot){const artwork=resolveHistoricalArtwork(snapshot);return {...artwork,thumbnailPath:artwork.assetPath}}
module.exports={resolveHistoricalArtwork,resolveArtworkThumbnail}
