package pe.edu.sigta.dto;

import java.time.LocalDate;

public record DocumentoResponse(Long id, String numeroDocumento, String tipoDocumento,
                                LocalDate fechaEmision, LocalDate fechaVencimiento, String estado,
                                boolean tienePdf, String codigoSolicitud) {
}
