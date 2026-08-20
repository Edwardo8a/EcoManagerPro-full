import { supabase } from '../src/config/database.js';
import { getCollection, closeConnection } from '../src/models/denunciaModel.js';

async function migrateDenuncias() {
  console.log('🔄 Iniciando migración de denuncias...');
  
  try {
    const { data: denuncias, error } = await supabase.from('denuncias').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    
    console.log(`📊 Encontradas ${denuncias.length} denuncias en Supabase`);
    
    const { col } = await getCollection('denuncias');
    let migradas = 0, errores = 0;
    
    for (const denuncia of denuncias) {
      try {
        const denunciaMongo = {
          idSeguimiento: denuncia.folio,
          folio: denuncia.folio,
          tipo: denuncia.tipo,
          descripcion: denuncia.descripcion,
          direccion: denuncia.direccion,
          coordenadas: denuncia.ubicacion ? { lat: denuncia.ubicacion.coordinates?.[1], lng: denuncia.ubicacion.coordinates?.[0] } : null,
          fechaIncidente: denuncia.fecha_incidente,
          responsable: denuncia.responsable,
          urgencia: denuncia.urgencia,
          telefonoContacto: denuncia.telefono_contacto,
          estado: denuncia.estado,
          fuente: 'migracion',
          fechaRecepcion: denuncia.created_at,
          usuario_id: denuncia.usuario_id,
          metadata: { migrado: true, fecha_migracion: new Date().toISOString() }
        };
        
        await col.updateOne({ folio: denuncia.folio }, { $set: denunciaMongo }, { upsert: true });
        migradas++;
        console.log(`✅ Migrada: ${denuncia.folio}`);
      } catch (err) {
        errores++;
        console.error(`❌ Error migrando ${denuncia.folio}:`, err.message);
      }
    }
    
    console.log(`\n📋 Resumen:\n   ✅ Migradas: ${migradas}\n   ❌ Errores: ${errores}\n   📊 Total: ${denuncias.length}`);
    await closeConnection();
  } catch (error) {
    console.error('Error en migración:', error);
  }
}

migrateDenuncias().catch(console.error);