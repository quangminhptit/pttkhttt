package pttkhttt.btl.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "tblemployee")
@PrimaryKeyJoinColumn(name = "id_member")
public class Employee extends Member{

    @Column(name = "employee_code")
    private String employeeCode;

    @Column(name = "role")
    private String role;

    @Transient
    private long shippedOrders;

}