package pttkhttt.btl.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import pttkhttt.btl.backend.dao.*;
import pttkhttt.btl.backend.model.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class RestController1 {

    private final EmployeeDAO employeeDAO;

    private final FoodDAO foodDAO;

    private final OrderDAO orderDAO;

    @PostMapping("/login")
    public Member login(@RequestBody Member member){
        MemberDAO memberDAO = MemberDAOFactory.getMemberDAO(member.getMemberRole());
        return memberDAO.checkLogin(member);
    }
    
    @GetMapping("/search-food")
    public List<Food> searchFood(@RequestParam String name) {
        return foodDAO.searchFood(name);
    }

    @GetMapping("/get-employee-info")
    public Employee getEmployeeInfo(@RequestParam int employeeId) {
        return employeeDAO.getEmployeeInfo(employeeId);
    }

    @GetMapping("/get-order-list-by-status")
    public List<Order> getOrderListByStatus(@RequestParam String status){
        return orderDAO.getOrderListByStatus(status);
    }

    @GetMapping("/get-order-info")
    public Order getOrderInfo(@RequestParam int orderId){
        return orderDAO.getOrderInfo(orderId);
    }

    @PostMapping("/approve-order")
    public void approveOrder(@RequestParam int orderId){
        orderDAO.approveOrder(orderId);
    }

    @PostMapping("/cancel-order")
    public void cancelOrder(@RequestBody CancelledOrder order){
        orderDAO.cancelOrder(order);
    }

    @PostMapping("/update-order-food-list")
    public Order updateOrderFoodList(@RequestBody Order dto){
        return orderDAO.updateOrderFoodList(dto);
    }

    @PostMapping("/assign-deliver")
    public boolean assignDeliver(@RequestParam int orderId,
                                 @RequestParam int employeeId){
        return orderDAO.assignDeliver(orderId, employeeId);
    }

    @PostMapping("/cancel-assign-deliver")
    public boolean cancelAssignDeliver(@RequestParam int orderId){
        return orderDAO.cancelAssignDeliver(orderId);
    }

    @PostMapping("/mark-as-delivery")
    public boolean markAsDelivery(@RequestParam int orderId){
        return orderDAO.markOrderAsDelivery(orderId);
    }

    @GetMapping("/get-employee-list-by-role")
    public List<Employee> getEmployeeListByRole(@RequestParam String role){
        return employeeDAO.getAvailableDeliverEmployeeList();
    }

    @GetMapping("/get-deliver-order-list")
    public List<Order> getDeliverOrderList(){
        return orderDAO.getDeliverOrderList();
    }

}
