package pttkhttt.btl.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

@Getter
@Setter
@Entity
@Table(name = "tblfood")
public class Food {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "code")
    private String code;

    @Column(name = "name")
    private String name;

    @Column(name = "price")
    private Integer price;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    @Column(name = "description")
    private String description;

    @Column(name = "sale_percent")
    private Double salePercent;

    @Column(name = "quantity")
    private Integer quantity;

    @ManyToOne(fetch = FetchType.LAZY)
    @JsonIgnore
    @JoinColumn(name = "id_store")
    private Store store;

    @OneToMany(mappedBy = "food")
    @JsonIgnore
    private Set<OrderedFood> orderedFoods = new LinkedHashSet<>();

}