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
@Table(name = "tblpromotion")
public class Promotion {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "code")
    private String code;

    @Column(name = "start_date")
    private Instant startDate;

    @Column(name = "end_date")
    private Instant endDate;

    @Column(name = "off_percent")
    private Double offPercent;

    @Column(name = "max_amount")
    private Integer maxAmount;

    @Column(name = "description")
    private String description;

    @OneToMany(mappedBy = "promotion")
    @JsonIgnore
    private Set<OrderPromotion> orderPromotions = new LinkedHashSet<>();

}