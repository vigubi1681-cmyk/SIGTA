package pe.edu.sigta.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.edu.sigta.dto.DocumentoVerificacion;
import pe.edu.sigta.service.DocumentoService;

@RestController
@RequestMapping("/api/publico")
public class PublicoController {

    private final DocumentoService service;

    public PublicoController(DocumentoService service) {
        this.service = service;
    }

    @GetMapping("/verificar/{token}")
    public DocumentoVerificacion verificar(@PathVariable String token) {
        return service.verificar(token);
    }
}
