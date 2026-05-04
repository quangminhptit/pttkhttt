package pttkhttt.btl.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import pttkhttt.btl.backend.model.enums.BillStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "tblbill")
public class Bill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "code")
    private String code;

    @Column(name = "created_at")
    private Instant createdAt = Instant.now();

    @Column(name = "total_amount")
    private Integer totalAmount;

    @Column(name = "sale_amount")
    private Integer saleAmount;

    @Column(name = "status")
    @Enumerated(EnumType.STRING)
    private BillStatus status;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_order")
    @JsonIgnore
    private Order idOrder;

}