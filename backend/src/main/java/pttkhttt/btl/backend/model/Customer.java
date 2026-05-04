package pttkhttt.btl.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.LinkedHashSet;
import java.util.Set;

@Getter
@Setter
@Entity
@Table(name = "tblcustomer")
@PrimaryKeyJoinColumn(name = "id_member")
public class Customer extends Member{

    @Column(name = "customer_code")
    private String customerCode;

    @Column(name = "email")
    private String email;

    @Column(name = "address")
    private String address;

    @OneToMany(mappedBy = "customer")
    @JsonIgnore
    private Set<Order> orders = new LinkedHashSet<>();

}