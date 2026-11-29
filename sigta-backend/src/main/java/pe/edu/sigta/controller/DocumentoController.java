package pe.edu.sigta.controller;

import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.sigta.dto.AprobacionResponse;
import pe.edu.sigta.dto.DocumentoResponse;
import pe.edu.sigta.security.UsuarioActual;
import pe.edu.sigta.service.DocumentoService;

@RestController
public class DocumentoController {

    private final DocumentoService service;

    public DocumentoController(DocumentoService service) {
        this.service = service;
    }

    @PostMapping("/api/solicitudes/{id}/aprobar")
    @ResponseStatus(HttpStatus.CREATED)
    public AprobacionResponse aprobar(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        return service.aprobar(id, UsuarioActual.desde(jwt));
    }

    @GetMapping("/api/documentos")
    public List<DocumentoResponse> listar(@AuthenticationPrincipal Jwt jwt) {
        return service.listar(UsuarioActual.desde(jwt));
    }

    @GetMapping("/api/documentos/{id}/pdf")
    public ResponseEntity<Resource> pdf(@PathVariable Long id, @AuthenticationPrincipal Jwt jwt) {
        var d = service.descargarPdf(id, UsuarioActual.desde(jwt));
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename(d.nombre(), StandardCharsets.UTF_8).build().toString())
                .body(d.recurso());
    }
}