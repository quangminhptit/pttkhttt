package pttkhttt.btl.backend.dao;

import org.springframework.stereotype.Service;
import pttkhttt.btl.backend.model.Member;

@Service
public class CustomerDAO extends MemberDAO{

    @Override
    public Member checkLogin(Member dto) {
        return null;
    }

}