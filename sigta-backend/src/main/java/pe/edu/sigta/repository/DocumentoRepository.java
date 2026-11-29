package pe.edu.sigta.repository;

import java.sql.Types;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.SqlOutParameter;
import org.springframework.jdbc.core.SqlParameter;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.simple.SimpleJdbcCall;
import org.springframework.stereotype.Repository;
import pe.edu.sigta.dto.DocumentoDto;
import pe.edu.sigta.dto.DocumentoVerificacion;

@Repository
public class DocumentoRepository {

    private final SimpleJdbcCall aprobarCall;
    private final SimpleJdbcCall actualizarPdfCall;
    private final SimpleJdbcCall verificarCall;
    private final SimpleJdbcCall listarCall;

    public DocumentoRepository(JdbcTemplate jdbc) {
        aprobarCall = new SimpleJdbcCall(jdbc)
                .withProcedureName("sp_aprobar_y_emitir_documento")
                .withoutProcedureColumnMetaDataAccess()
                .declareParameters(
                        new SqlParameter("p_solicitud_id", Types.BIGINT),
                        new SqlParameter("p_usuario_id", Types.BIGINT),
                        new SqlParameter("p_token_hash", Types.VARCHAR),
                        new SqlParameter("p_archivo_pdf", Types.VARCHAR),
                        new SqlOutParameter("p_documento_id", Types.BIGINT),
                        new SqlOutParameter("p_numero_documento", Types.VARCHAR));

        actualizarPdfCall = new SimpleJdbcCall(jdbc)
                .withProcedureName("sp_actualizar_pdf_documento")
                .withoutProcedureColumnMetaDataAccess()
                .declareParameters(
                        new SqlParameter("p_documento_id", Types.BIGINT),
                        new SqlParameter("p_archivo_pdf", Types.VARCHAR));

        verificarCall = new SimpleJdbcCall(jdbc)
                .withProcedureName("sp_verificar_documento")
                .withoutProcedureColumnMetaDataAccess()
                .declareParameters(new SqlParameter("p_token_hash", Types.VARCHAR))
                .returningResultSet("filas", (rs, i) -> new DocumentoVerificacion(
                        rs.getString("numero_documento"),
                        rs.getString("tipo_documento"),
                        rs.getObject("fecha_emision", LocalDate.class),
                        rs.getObject("fecha_vencimiento", LocalDate.class),
                        rs.getString("estado"),
                        rs.getString("titular"),
                        rs.getString("nombre_comercial"),
                        rs.getString("direccion_establecimiento")));

        listarCall = new SimpleJdbcCall(jdbc)
                .withProcedureName("sp_listar_documentos_emitidos")
                .withoutProcedureColumnMetaDataAccess()
                .declareParameters(new SqlParameter("p_solicitante_id", Types.BIGINT))
                .returningResultSet("filas", (rs, i) -> new DocumentoDto(
                        rs.getLong("id"),
                        rs.getString("numero_documento"),
                        rs.getString("tipo_documento"),
                        rs.getObject("fecha_emision", LocalDate.class),
                        rs.getObject("fecha_vencimiento", LocalDate.class),
                        rs.getString("estado"),
                        rs.getString("archivo_pdf"),
                        rs.getString("codigo_solicitud")));
    }

    public record Emision(Long documentoId, String numeroDocumento) {
    }

    public Emision aprobarYEmitir(Long solicitudId, Long usuarioId, String tokenHash) {
        Map<String, Object> salida = aprobarCall.execute(new MapSqlParameterSource()
                .addValue("p_solicitud_id", solicitudId)
                .addValue("p_usuario_id", usuarioId)
                .addValue("p_token_hash", tokenHash)
                .addValue("p_archivo_pdf", null));
        return new Emision(((Number) salida.get("p_documento_id")).longValue(),
                (String) salida.get("p_numero_documento"));
    }

    public void actualizarPdf(Long documentoId, String ruta) {
        actualizarPdfCall.execute(new MapSqlParameterSource()
                .addValue("p_documento_id", documentoId)
                .addValue("p_archivo_pdf", ruta));
    }

    @SuppressWarnings("unchecked")
    public DocumentoVerificacion verificar(String tokenHash) {
        Map<String, Object> salida = verificarCall.execute(
                new MapSqlParameterSource("p_token_hash", tokenHash));
        List<DocumentoVerificacion> filas = (List<DocumentoVerificacion>) salida.get("filas");
        return filas.isEmpty() ? null : filas.get(0);
    }

    @SuppressWarnings("unchecked")
    public List<DocumentoDto> listar(Long solicitanteId) {
        Map<String, Object> salida = listarCall.execute(
                new MapSqlParameterSource("p_solicitante_id", solicitanteId));
        return (List<DocumentoDto>) salida.get("filas");
    }
}