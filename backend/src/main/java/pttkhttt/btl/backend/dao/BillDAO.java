package pttkhttt.btl.backend.dao;

import org.springframework.stereotype.Service;
import pttkhttt.btl.backend.model.Bill;

@Service
public class BillDAO extends DAO{

    public boolean addBill(Bill bill) {
        return em.merge(bill) != null;
    }

}
