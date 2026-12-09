
package com.example.product.controller;

import com.example.product.entity.Product;
import com.example.product.repository.ProductRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;

@RestController
@RequestMapping("/products")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:4173"
})
public class ProductController {

    private final ProductRepository productRepository;

    public ProductController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // GET
    @GetMapping
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // POST
    @PostMapping
    public Product addProduct(@RequestBody Product product) {
        if (product.getQuantity() == null) {
            product.setQuantity(0);
        }
        return productRepository.save(product);
    }

    // PUT - Update product
    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Integer id,
            @RequestBody Product newProduct) {

        Product product = findProduct(id);

        product.setName(newProduct.getName());
        product.setAddress(newProduct.getAddress());

        return productRepository.save(product);
    }

    // INCREMENT quantity
    @PutMapping("/{id}/increment")
    public Product incrementQuantity(@PathVariable Integer id) {

        Product product = findProduct(id);

        product.setQuantity(product.getQuantity() + 1);

        return productRepository.save(product);
    }

    // DECREMENT quantity
    @PutMapping("/{id}/decrement")
    public Product decrementQuantity(@PathVariable Integer id) {

        Product product = findProduct(id);

        if (product.getQuantity() > 0) {
            product.setQuantity(product.getQuantity() - 1);
        }

        return productRepository.save(product);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public String deleteProduct(@PathVariable Integer id) {

        Product product = findProduct(id);

        productRepository.delete(product);

        return "Product deleted successfully";
    }

    // Find product by ID
    private Product findProduct(Integer id) {
        return productRepository.findById(id)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"));
    }
}
