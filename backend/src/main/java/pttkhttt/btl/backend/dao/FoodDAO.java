package pttkhttt.btl.backend.dao;

import jakarta.persistence.Query;
import org.springframework.stereotype.Service;
import pttkhttt.btl.backend.model.Food;

import java.util.List;

@Service
public class FoodDAO extends DAO{

    public List<Food> searchFood(String name) {
        String sql = """
                select f from Food f
                where f.name like concat('%', :name, '%')
                """;
        Query q = em.createQuery(sql, Food.class);
        q.setParameter("name", name);
        return q.getResultList();
    }

    public Food findById(Integer id) {
        return em.find(Food.class, id);
    }
}
