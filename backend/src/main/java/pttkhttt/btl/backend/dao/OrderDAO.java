package pttkhttt.btl.backend.dao;

import jakarta.persistence.Query;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pttkhttt.btl.backend.config.MyUserDetail;
import pttkhttt.btl.backend.exception.BadRequestException;
import pttkhttt.btl.backend.model.*;
import pttkhttt.btl.backend.model.enums.BillStatus;
import pttkhttt.btl.backend.model.enums.OrderStatus;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderDAO extends DAO{

    private final BillDAO billDAO;

    public List<Order> getOrderListByStatus(String status) {
        String sql = "select o from Order o where o.status = :status";
        Query query = em.createQuery(sql, Order.class);
        @SuppressWarnings("unchecked")
        List<Order> orders = query.setParameter("status", OrderStatus.valueOf(status))
                .getResultList();
        return orders;
    }

    public Order getOrderInfo(int orderId) {
        return findById(orderId);
    }

    @Transactional
    public void approveOrder(int orderId) {
        Order res = findById(orderId);
        res.setStatus(OrderStatus.READY_TO_SHIP);
        OrderApproveAssign orderAssignment = new OrderApproveAssign();
        orderAssignment.setOrder(res);
        int employeeId = ((MyUserDetail)SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getId();
        Employee employee = employeeDAO.findById(employeeId);
        orderAssignment.setEmployee(employee);

        Bill bill = new Bill();
        bill.setCode("B" + res.getCode());
        bill.setStatus(BillStatus.NOT_PAID);
        int subTotal = res.getOrderedFoods().stream()
                .reduce(0,
                        (init, f)
                                -> init + (int)(f.getPrice() * 1.0 * (100 - f.getSalePercent()) / 100) * f.getQuantity(),
                        Integer::sum);
        int sale = res.getOrderPromotions().stream()
                .reduce(0, (init, p) -> init + p.getSaleAmount(), Integer::sum);
        bill.setSaleAmount(sale);
        bill.setTotalAmount(subTotal + res.getShippingFee() - sale);
        billDAO.addBill(bill);
//        em.merge(res);
        em.merge(orderAssignment);
    }

    @Transactional
    public void cancelOrder(CancelledOrder order) {
        Order res = findById(order.getId());
        res.setStatus(OrderStatus.CANCELLED);
        OrderCancelAssign orderAssignment = new OrderCancelAssign();
        orderAssignment.setOrder(res);
        order.setOrder(res);
        int employeeId = ((MyUserDetail)SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getId();
        Employee employee = employeeDAO.findById(employeeId);
        orderAssignment.setEmployee(employee);
        em.persist(order);
//        em.merge(res);
        em.merge(orderAssignment);

        if(res.getBill() != null) em.remove(res.getBill());
        for(OrderedFood orderedFood : res.getOrderedFoods()) {
            Food food = foodDAO.findById(orderedFood.getFood().getId());
            food.setQuantity(food.getQuantity() + orderedFood.getQuantity());
//            em.merge(food);
        }
    }

    @Transactional
    public Order updateOrderFoodList(Order orderReq) {
        Order order = findById(orderReq.getId());
        Set<OrderedFood> foodUpdates = orderReq.getOrderedFoods();
        Map<Integer, OrderedFood> foodMap = order.getOrderedFoods().stream()
                .collect(Collectors.toMap(OrderedFood::getId, o -> o));
        Set<OrderedFood> updated = new HashSet<>();
        for(OrderedFood newFood : foodUpdates) {
            if(foodMap.get(newFood.getId()) != null) {
                OrderedFood oldFood = foodMap.get(newFood.getId());
                Food cur = foodDAO.findById(newFood.getFood().getId());
                if(newFood.getQuantity() > oldFood.getQuantity()) {
                    if(cur.getQuantity() < newFood.getQuantity() - oldFood.getQuantity()) {
                        throw new BadRequestException("Remain quantity is not enough");
                    }
                    cur.setQuantity(cur.getQuantity() - (newFood.getQuantity() - oldFood.getQuantity()));
                }
                else{
                    cur.setQuantity(cur.getQuantity() + (oldFood.getQuantity() - newFood.getQuantity()));
                }
                oldFood.setQuantity(newFood.getQuantity());
                updated.add(oldFood);
            }
            else{
                Food cur = foodDAO.findById(newFood.getFood().getId());
                if(newFood.getQuantity() > cur.getQuantity()) {
                    throw new BadRequestException("Remain quantity is not enough");
                }
                cur.setQuantity(cur.getQuantity() - newFood.getQuantity());
                OrderedFood add = new OrderedFood();
                add.setQuantity(newFood.getQuantity());
                add.setFood(cur);
                add.setOrder(order);
                add.setPrice(cur.getPrice());
                add.setSalePercent(cur.getSalePercent());
                add = em.merge(add);
                updated.add(add);
            }
        }
        for(OrderedFood orderedFood : updated) {
            if(foodMap.get(orderedFood.getId()) != null) {
                foodMap.remove(orderedFood.getId());
            }
        }
        for(OrderedFood del : foodMap.values()) {
            Food food = del.getFood();
            food.setQuantity(food.getQuantity() + del.getQuantity());
            em.remove(del);
            em.merge(food);
        }
        order.setOrderedFoods(updated);

        int subTotal = order.getOrderedFoods().stream()
                .reduce(0,
                        (init, f)
                                -> init + (int)(f.getPrice() * 1.0 * (100 - f.getSalePercent()) / 100) * f.getQuantity(),
                        Integer::sum);

        for(OrderPromotion promotion : order.getOrderPromotions()) {
            promotion.setSaleAmount(
                    (int)Math.min(promotion.getPromotion().getMaxAmount(),
                            1.0 * subTotal * promotion.getPromotion().getOffPercent() / 100));
        }
//        order = em.merge(order);
        return order;
    }

    public Order findById(int orderId) {
        return em.find(Order.class, orderId);
    }

    private final EmployeeDAO employeeDAO;

    private final FoodDAO foodDAO;

    @Transactional
    public boolean assignDeliver(int orderId, int employeeId) {
        Order order = findById(orderId);
        if(order.getStatus() != OrderStatus.READY_TO_SHIP)
            throw new BadRequestException("Order's status is not valid");
        OrderDeliverAssign assignment = new OrderDeliverAssign();
        assignment.setOrder(order);
        Employee e = employeeDAO.findById(employeeId);
        assignment.setEmployee(e);
        em.merge(assignment);
        return true;
    }

    @Transactional
    public boolean cancelAssignDeliver(int orderId) {
        Order order = findById(orderId);
        OrderDeliverAssign assignment = order.getDeliverAssign();
        order.setDeliverAssign(null);
        em.remove(assignment);
        return true;
    }

    @Transactional
    public boolean markOrderAsDelivery(int orderId) {
        Order order = findById(orderId);
        order.setStatus(OrderStatus.SHIPPING);
        return true;
    }

    public List<Order> getDeliverOrderList() {
        int userId = ((MyUserDetail)SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getId();
        String sql = """
                select o from Order o
                join OrderDeliverAssign da\s
                on o.id = da.order.id
                where da.employee.id = :employeeId and o.status in ('READY_TO_SHIP', 'SHIPPING')
                """;
        Query query = em.createQuery(sql, Order.class);
        query.setParameter("employeeId", userId);
        return query.getResultList();
    }
}
