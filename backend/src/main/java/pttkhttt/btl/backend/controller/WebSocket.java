package pttkhttt.btl.backend.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class WebSocket {

    private final SimpMessagingTemplate template;

    @MessageMapping("/send-assign-noti")
//    @SendTo("/notification/assign-noti")
    public void sendAssignNoti(@Payload Map<String, String> message){
        template.convertAndSendToUser(message.get("employeeUsername"),
                "/assign-noti",
                message);
    }

}
