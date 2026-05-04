package pttkhttt.btl.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import pttkhttt.btl.backend.model.enums.OrderStatus;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

@Getter
@Setter
@Entity
@Table(name = "tblorder")
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Integer id;

    @Column(name = "code")
    private String code;

    @Column(name = "created_at")
    private Instant createdAt;

    @Column(name = "address")
    private String address;

    @Column(name = "shipping_fee")
    private Integer shippingFee;

    @Column(name = "status")
    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    @Column(name = "payment_method")
    private String paymentMethod;

    @Column(name = "note")
    private String note;

    @ManyToOne
    @JoinColumn(name = "id_customer")
    private Customer customer;

    @OneToOne(mappedBy = "idOrder")
    private Bill bill;

    @OneToOne(mappedBy = "order")
    private OrderApproveAssign approveAssign;

    @OneToOne(mappedBy = "order")
    private OrderCancelAssign cancelAssign;

    @OneToOne(mappedBy = "order")
    private OrderDeliverAssign deliverAssign;

    @OneToOne(mappedBy = "order")
    private CancelledOrder cancelledOrder;

//    @OneToMany(mappedBy = "order")
//    private Set<OrderAssignment> orderAssignments = new LinkedHashSet<>();

    @OneToMany(mappedBy = "order")
    private Set<OrderedFood> orderedFoods = new LinkedHashSet<>();

    @OneToMany(mappedBy = "idOrder")
    private Set<OrderPromotion> orderPromotions = new LinkedHashSet<>();
}