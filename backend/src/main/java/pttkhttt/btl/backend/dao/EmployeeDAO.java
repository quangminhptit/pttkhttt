package pttkhttt.btl.backend.dao;

import jakarta.persistence.Query;
import jakarta.persistence.Tuple;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import pttkhttt.btl.backend.exception.BadRequestException;
import pttkhttt.btl.backend.model.Employee;
import pttkhttt.btl.backend.model.Member;
import pttkhttt.btl.backend.util.JwtUtil;

import java.util.HashMap;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EmployeeDAO extends MemberDAO{

    private final JwtUtil jwtUtil;

    @Override
    public Member checkLogin(Member member) {
        String sql = """
                select e from Employee e
                where e.username = :username and e.password = :password
                """;
        Query q = em.createQuery(sql, Employee.class);
        q.setParameter("username", member.getUsername())
                .setParameter("password", member.getPassword());
        @SuppressWarnings("unchecked")
        List<Employee> list = q.getResultList();
        Employee e = list.isEmpty() ? null : list.getFirst();
        if(e == null) throw new BadRequestException("Invalid username or password");
        String token = jwtUtil.generateAccessToken(e, new HashMap<>());
        e.setToken(token);
        return e;
    }

    public Employee getEmployeeInfo(int employeeId) {
        return findById(employeeId);
    }

    public Employee findById(int id) {
        return em.find(Employee.class, id);
    }

    public List<Employee> getAvailableDeliverEmployeeList() {
        String sql = """
            select m.id, e.employee_code, e.role, m.full_name, m.phone_number, m.username,
              (
                  select count(*) as shipped_orders from tblemployee e
                  left join tblorderdeliverassign da
                  on e.id_member = da.id_employee
                  join tblorder o
                  on o.id = da.id_order
                  where date(da.assigned_at) = cast(now() as date) and o.status = 'SHIPPED' and e.id_member = m.id
                  group by e.id_member
              ) as shipped_orders
              from tblemployee e
              left join tblorderdeliverassign da
              on e.id_member = da.id_employee
              left join tblorder o
              on o.id = da.id_order
              join tblmember m
              on m.id = e.id_member
              where e.id_member not in
              (
                  select e.id_member from tblemployee e
                  join tblorderdeliverassign da
                  on e.id_member = da.id_employee
                  join tblorder o
                  on o.id = da.id_order
                  where o.status in ('SHIPPING', 'READY_TO_SHIP')
              )
              and e.role = 'DeliveryEmployee'
              group by m.id, e.employee_code, e.role, m.full_name, m.phone_number, m.username;
        """;
        Query q = em.createNativeQuery(sql, Tuple.class);
        @SuppressWarnings("unchecked")
        List<Tuple> list = q.getResultList();
        return list.stream()
                .map(t -> {
                    Employee e = new Employee();
                    e.setId(t.get("id", Integer.class));
                    e.setUsername(t.get("username", String.class));
                    e.setRole(t.get("role", String.class));
                    e.setEmployeeCode(t.get("employee_code", String.class));
                    e.setFullName(t.get("full_name", String.class));
                    e.setPhoneNumber(t.get("phone_number", String.class));
                    e.setShippedOrders(t.get("shipped_orders") != null  ? t.get("shipped_orders", Long.class) : 0);
                    return e;
                })
                .toList();
    }

}