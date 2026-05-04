package pttkhttt.btl.backend.dao;

import jakarta.persistence.Query;
import org.springframework.stereotype.Service;
import pttkhttt.btl.backend.model.Member;

import java.util.List;

@Service
public class MemberDAO extends DAO{

    public Member checkLogin(Member member){
        String sql = "select m from Member m " +
                "where m.username = :username and m.password = :password";
        Query query = em.createQuery(sql, Member.class);
        query.setParameter("username", member.getUsername());
        query.setParameter("password", member.getPassword());
        @SuppressWarnings("unchecked")
        List<Member> members = query.getResultList();
        return members.getFirst();
    };

    public Member findByUsername(String username) {
        String sql = "select m from Member m where m.username = :username";
        Query q = em.createQuery(sql, Member.class);
        q.setParameter("username", username);
        try{
            return (Member) q.getSingleResult();
        }
        catch (Exception e){
            return null;
        }
    }
}
