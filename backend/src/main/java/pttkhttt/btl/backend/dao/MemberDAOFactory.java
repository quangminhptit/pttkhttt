package pttkhttt.btl.backend.dao;

import pttkhttt.btl.backend.BackendApplication;

public class MemberDAOFactory {

    public static MemberDAO getMemberDAO(String role) {
        if(role.equalsIgnoreCase("EMPLOYEE")){
            return BackendApplication.context.getBean(EmployeeDAO.class);
        }
        else if(role.equalsIgnoreCase("CUSTOMER")){
            return BackendApplication.context.getBean(CustomerDAO.class);
        }
        return BackendApplication.context.getBean(EmployeeDAO.class);
    }

}
