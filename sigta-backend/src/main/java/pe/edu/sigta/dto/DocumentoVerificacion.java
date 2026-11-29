package pe.edu.sigta.dto;

import java.time.LocalDate;

public record DocumentoVerificacion(String numeroDocumento, String tipoDocumento,
                                    LocalDate fechaEmision, LocalDate fechaVencimiento,
                                    String estado, String titular, String nombreComercial,
                                    String direccionEstablecimiento) {
}