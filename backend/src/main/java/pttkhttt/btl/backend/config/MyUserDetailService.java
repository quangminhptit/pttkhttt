package pttkhttt.btl.backend.config;

import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Component;
import pttkhttt.btl.backend.dao.MemberDAO;
import pttkhttt.btl.backend.model.Member;

@Component
@RequiredArgsConstructor
public class MyUserDetailService implements UserDetailsService {

    private final MemberDAO memberDAO;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Member member = memberDAO.findByUsername(username);
        if(member == null)
                throw new UsernameNotFoundException("Username not found");
        return new MyUserDetail(member);
    }

}
