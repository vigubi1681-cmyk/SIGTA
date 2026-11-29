package pe.edu.sigta.dto;

import java.time.LocalDate;

public record DocumentoDto(Long id, String numeroDocumento, String tipoDocumento,
                           LocalDate fechaEmision, LocalDate fechaVencimiento, String estado,
                           String archivoPdf, String codigoSolicitud) {

    // Lo que se muestra al cliente: nunca la ruta interna del servidor
    public DocumentoResponse publico() {
        return new DocumentoResponse(id, numeroDocumento, tipoDocumento, fechaEmision,
                fechaVencimiento, estado, archivoPdf != null, codigoSolicitud);
    }
}
