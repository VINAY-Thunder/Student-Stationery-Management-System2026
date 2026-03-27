package com.Vinay.CRM12.Model.Controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.Vinay.CRM12.Model.GeometryBoxSale;
import com.Vinay.CRM12.Service.Iservice;

import java.util.List;

@RestController
@RequestMapping("/api/geometry")
@CrossOrigin(origins = "http://localhost:3000")
public class HelloControllers {

    private Iservice service;

    @Autowired
    public void setService(Iservice service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<Iterable<GeometryBoxSale>> getAllGeometry() {
        return ResponseEntity.ok(service.FindAllGeometry());
    }

    @GetMapping("/{id}")
    public ResponseEntity<GeometryBoxSale> getGeometryById(@PathVariable Long id) {
        GeometryBoxSale item = service.fetchCustomerById(id);
        if (item == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(item);
    }

    @PostMapping
    public ResponseEntity<GeometryBoxSale> createGeometry(@RequestBody GeometryBoxSale geobox) {
        GeometryBoxSale saved = service.registerGeometry(geobox);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<GeometryBoxSale> updateGeometry(@PathVariable Long id, @RequestBody GeometryBoxSale geobox) {
        geobox.setGeometryId(id);
        GeometryBoxSale updated = service.registerGeometry(geobox);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGeometry(@PathVariable Long id) {
        service.Removegeometry(id);
        return ResponseEntity.noContent().build();
    }
}
